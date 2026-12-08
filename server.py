#!/usr/bin/env python3
"""Kernel Crew kiosk: Python standard library only. python3 server.py"""
import argparse
import http.server
import ipaddress
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import sys
import time
import uuid
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
MAX_UPLOAD = 5 * 1024 * 1024
FILE_ID = re.compile(r'^[0-9a-f]{32}\.(jpg|webp)$')


def lan_interfaces():
    """List physical LAN adapters before considering the OS default (VPN) route."""
    candidates = []
    def add(name, address, priority=1):
        try:
            ip = ipaddress.IPv4Address(address)
            if ip.is_loopback or ip.is_link_local or ip.is_unspecified or ip.is_multicast:
                return
        except ipaddress.AddressValueError:
            return
        if not any(item['address'] == address for item in candidates):
            candidates.append({'name': name, 'address': address, 'priority': priority})

    if sys.platform == 'win32':
        # Structured JSON avoids parsing localized ipconfig output. -Physical
        # excludes VPN, Hyper-V, WSL and VirtualBox adapters on Windows.
        script = """[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new();
$ErrorActionPreference = 'Stop';
@(Get-NetAdapter -Physical | Where-Object Status -eq 'Up' | ForEach-Object {
  $adapter = $_;
  Get-NetIPAddress -AddressFamily IPv4 -InterfaceIndex $adapter.ifIndex -ErrorAction SilentlyContinue |
  Where-Object AddressState -eq 'Preferred' | ForEach-Object {
    [PSCustomObject]@{name=$adapter.Name;address=$_.IPAddress;wifi=($adapter.NdisPhysicalMedium -eq 9 -or $adapter.NdisPhysicalMedium -eq 1)}
  }
}) | ConvertTo-Json -Compress"""
        try:
            result = subprocess.run(['powershell.exe', '-NoProfile', '-NonInteractive', '-Command', script],
                                    capture_output=True, text=True, encoding='utf-8', timeout=8, check=True)
            adapters = json.loads(result.stdout.lstrip('\ufeff') or '[]')
            if isinstance(adapters, dict):
                adapters = [adapters]
            for adapter in adapters:
                add(adapter['name'], adapter['address'], 0 if adapter.get('wifi') else 1)
        except (OSError, ValueError, KeyError, subprocess.SubprocessError):
            pass
    elif sys.platform == 'darwin':
        try:
            output = subprocess.run(['/sbin/ifconfig'], capture_output=True,
                                    text=True, timeout=2, check=True).stdout
            for block in re.split(r'(?m)(?=^\S)', output):
                name = block.split(':', 1)[0]
                if not re.fullmatch(r'en\d+', name) or 'status: active' not in block:
                    continue
                for address in re.findall(r'\binet (\d+\.\d+\.\d+\.\d+)', block):
                    add(name, address)
        except (OSError, subprocess.SubprocessError):
            pass
    if sys.platform not in ('win32', 'darwin'):
        # On Linux, prefer the actual Wi-Fi/Ethernet address over VPN and container
        # routes. A default-route probe alone can return an IP no phone can reach.
        try:
            interfaces = json.loads(subprocess.run(
                ['ip', '-j', '-4', 'addr', 'show', 'up'], capture_output=True,
                text=True, timeout=2, check=True).stdout)
            for interface in interfaces:
                name = interface.get('ifname', '')
                if not re.match(r'^(wl|en|eth)', name):
                    continue
                for addr in interface.get('addr_info', []):
                    if addr.get('scope') == 'global' and addr.get('family') == 'inet':
                        add(name, addr['local'], 0 if name.startswith('wl') else 1)
        except (OSError, ValueError, KeyError, subprocess.SubprocessError):
            pass
    if candidates:
        return sorted(candidates, key=lambda item: (item['priority'], item['name'], item['address']))
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            # UDP connect selects a route; it sends no packet and needs no Internet.
            s.connect(('192.0.2.1', 80))
            add('Default route (check VPN)', s.getsockname()[0], 2)
    except OSError:
        try:
            for address in socket.gethostbyname_ex(socket.gethostname())[2]:
                add('Host address', address, 2)
        except OSError:
            pass
    return candidates


def lan_ip():
    interfaces = lan_interfaces()
    return interfaces[0]['address'] if interfaces else '127.0.0.1'


class KioskServer(http.server.ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def json_response(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self.serve(False)

    def do_HEAD(self):
        self.serve(True)

    def serve(self, head):
        path = unquote(urlsplit(self.path).path)
        if path == '/api/config':
            if head:
                self.send_response(200)
                self.end_headers()
                return
            self.json_response(200, {'baseUrl': self.server.base_url, 'mode': 'LOCAL_LAN',
                                     'maxUploadBytes': MAX_UPLOAD,
                                     'lanDetected': self.server.lan_detected,
                                     'networkCandidates': self.server.network_candidates})
            return
        if path == '/connect':
            self.photo_page(None, True, head)
            return
        if path.startswith(('/download/', '/image/', '/photo/')):
            route, name = path.lstrip('/').split('/', 1)
            if not FILE_ID.fullmatch(name):
                self.send_error(404)
                return
            file = self.server.export_dir / name
            if route == 'photo':
                self.photo_page(name, file.is_file(), head)
                return
            try:
                with file.open('rb') as source:
                    self.send_response(200)
                    self.send_header('Content-Type', 'image/jpeg' if name.endswith('.jpg') else 'image/webp')
                    disposition = 'attachment' if route == 'download' else 'inline'
                    self.send_header('Content-Disposition', f'{disposition}; filename="Kernel-Crew-{name}"')
                    self.send_header('Content-Length', str(file.stat().st_size))
                    self.end_headers()
                    if not head:
                        self.copyfile(source, self.wfile)
            except FileNotFoundError:
                self.send_error(404, 'This souvenir is no longer available.')
            return
        # Never expose source server, config secrets, test files, or export directory listings.
        if path == '/':
            path = '/index.html'
        allowed = path in ('/index.html', '/styles.css', '/favicon.svg') or path.startswith(('/src/', '/config/', '/assets/'))
        resolved = (ROOT / path.lstrip('/')).resolve()
        if not allowed or ROOT not in resolved.parents or not resolved.is_file() or '..' in Path(path).parts:
            self.send_error(404)
            return
        self.path = path
        if head:
            super().do_HEAD()
        else:
            super().do_GET()

    def photo_page(self, name, available, head):
        # UUID-only paths are validated before interpolation. The scanner opens a
        # normal page, rather than handing an attachment to an in-app QR browser.
        if name is None:
            content = '<h1>اتصال الهاتف جاهز ✓</h1><p>هاتفك قادر على الوصول إلى سيرفر Kernel Crew.</p><p>ارجع إلى شاشة اللابتوب، أنشئ صورة جديدة وامسح رمزها لتنزيلها.</p>'
        elif available:
            content = f'''<p class="eyebrow">KERNEL CREW · خزانة السنافر</p>
<h1>سنفورك صار معك ✦</h1><p>احفظ صورتك وخذ الذكرى معك.</p>
<img class="souvenir" src="/image/{name}" alt="صورتك التذكارية من Kernel Crew">
<a class="download" href="/download/{name}" download="Kernel-Crew-Smurf.jpg">تنزيل الصورة</a>
<p class="hint">إذا فتح المتصفح الصورة بدل تنزيلها، اضغط عليها مطولاً واختر حفظ الصورة.</p>
<p class="hint">احفظها الآن؛ الرابط مؤقت.</p>'''
        else:
            content = '<h1>الصورة لم تعد متاحة</h1><p>ارجع إلى شاشة الخزانة وأنشئ رمز QR جديداً لصورتك.</p>'
        content = '<img class="brand-logo" src="/assets/branding/kernel-crew-logo.png" alt="Kernel Crew">' + content
        html = f'''<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>صورتك — Kernel Crew</title>
<style>@font-face{{font-family:Tajawal;src:url('/assets/fonts/tajawal-bold.ttf')}}
*{{box-sizing:border-box}}body{{margin:0;background:#f5f2ff;color:#302253;font-family:Tajawal,Arial,sans-serif;text-align:center}}
.brand-logo{{width:64px;height:64px;object-fit:contain;border-radius:16px;background:white;padding:6px}}
main{{width:min(100%,490px);margin:auto;padding:28px 20px}}h1{{font-size:28px;margin:12px 0}}p{{line-height:1.7;margin:10px 0}}
.eyebrow{{font-size:14px;color:#6b47bc;letter-spacing:1px}}.souvenir{{display:block;width:100%;height:auto;border-radius:20px;box-shadow:0 8px 28px #6449b326;margin:20px 0}}
.download{{display:block;padding:17px;background:linear-gradient(110deg,#6746e8,#7449bc);color:white;text-decoration:none;border-radius:14px;font-size:20px}}
.hint{{font-size:14px;color:#716887}}</style></head><body><main>{content}</main></body></html>'''.encode('utf-8')
        self.send_response(200 if available else 404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(html)))
        self.end_headers()
        if not head:
            self.wfile.write(html)

    def do_POST(self):
        if urlsplit(self.path).path != '/api/upload':
            self.json_response(404, {'error': 'Unknown endpoint'})
            return
        origin = self.headers.get('Origin')
        if origin and urlsplit(origin).netloc != self.headers.get('Host'):
            self.json_response(403, {'error': 'Upload must originate from this kiosk'})
            return
        try:
            size = int(self.headers.get('Content-Length', '0'))
        except ValueError:
            self.json_response(400, {'error': 'Invalid Content-Length'})
            return
        if not 0 < size <= MAX_UPLOAD:
            self.close_connection = True
            self.json_response(413, {'error': 'Image must be between 1 byte and 5 MiB'})
            return
        kind = self.headers.get('Content-Type', '').split(';')[0].strip()
        if kind not in ('image/jpeg', 'image/webp'):
            self.close_connection = True
            self.json_response(415, {'error': 'Only JPEG or WebP is supported'})
            return
        self.connection.settimeout(15)
        try:
            data = self.rfile.read(size)
            valid = (kind == 'image/jpeg' and data.startswith(b'\xff\xd8\xff') and data.endswith(b'\xff\xd9')) or (kind == 'image/webp' and data.startswith(b'RIFF') and data[8:12] == b'WEBP')
            if len(data) != size or not valid:
                self.json_response(400, {'error': 'Invalid image bytes'})
                return
            self.server.prune_exports()
            suffix = '.jpg' if kind == 'image/jpeg' else '.webp'
            name = uuid.uuid4().hex + suffix
            destination = self.server.export_dir / name
            with destination.open('xb') as target:
                target.write(data)
            self.json_response(201, {'id': name, 'url': self.server.base_url + '/photo/' + name,
                                     'downloadUrl': self.server.base_url + '/download/' + name,
                                     'baseUrlExplicit': self.server.base_url_explicit,
                                     'networkCandidates': self.server.network_candidates})
        except (OSError, TimeoutError):
            self.json_response(500, {'error': 'Could not save the image; use direct download'})


def make_server(args):
    export_dir = Path(args.export_dir).expanduser().resolve()
    export_dir.mkdir(parents=True, exist_ok=True)
    server = KioskServer((args.host, args.port), Handler)
    interfaces = lan_interfaces()
    ip = interfaces[0]['address'] if interfaces else '127.0.0.1'
    server.network_candidates = [{**item, 'baseUrl': f"http://{item['address']}:{server.server_port}"} for item in interfaces]
    server.lan_detected = ip != '127.0.0.1'
    base_url = args.base_url.rstrip('/') if args.base_url else f'http://{ip}:{server.server_port}'
    parsed = urlsplit(base_url)
    if parsed.scheme not in ('http', 'https') or not parsed.netloc or parsed.query or parsed.fragment or parsed.path not in ('', '/') or parsed.username:
        server.server_close()
        raise ValueError('--base-url must be an HTTP(S) origin, such as http://192.168.1.10:8000')
    server.base_url, server.export_dir = base_url, export_dir
    server.base_url_explicit = bool(args.base_url)
    server.last_prune = 0

    def prune():
        now = time.time()
        if now - server.last_prune < 300 or args.retention_hours == 0:
            return
        server.last_prune = now
        for file in export_dir.iterdir():
            try:
                if FILE_ID.fullmatch(file.name) and file.is_file() and file.stat().st_mtime < now - args.retention_hours * 3600:
                    file.unlink()
            except OSError:
                pass
    server.prune_exports = prune
    server.prune_exports()
    return server


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--strictPort', action='store_true', help=argparse.SUPPRESS)
    parser.add_argument('--host', default='0.0.0.0')
    parser.add_argument('--port', type=int, default=int(os.environ.get('PORT', '8000')))
    parser.add_argument('--base-url', default='', help='Public LAN origin embedded in QR codes')
    parser.add_argument('--export-dir', default=str(ROOT / 'exports'))
    parser.add_argument('--retention-hours', type=float, default=24, help='Delete expired exports (0 keeps forever)')
    args = parser.parse_args()
    if args.retention_hours < 0:
        parser.error('--retention-hours must be nonnegative')
    try:
        server = make_server(args)
    except (OSError, ValueError) as exc:
        parser.exit(1, f'Cannot start kiosk: {exc}\n')
    print(f'\nKernel Crew • Smurf Wardrobe\nLaptop: http://localhost:{server.server_port}\nPhone / QR: {server.base_url}\nBoth devices must use the same Wi-Fi / hotspot.\nCtrl+C to stop.\n', flush=True)
    for adapter in server.network_candidates:
        print(f"  {adapter['name']}: {adapter['baseUrl']}/connect", flush=True)
    print('Open the /connect link ON THE PHONE before the event. If unreachable, check the firewall, VPN and Wi-Fi client isolation.', flush=True)
    if not server.lan_detected and not args.base_url:
        print('No LAN interface detected. Connect Wi-Fi or supply --base-url.', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nKiosk stopped.')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
