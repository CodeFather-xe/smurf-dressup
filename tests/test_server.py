"""Integration checks using only the Python standard library."""
import argparse
import base64
from contextlib import closing
import http.client
from pathlib import Path
import sys
import tempfile
import threading
import unittest
import json
import os
import time
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server import make_server, lan_ip, lan_interfaces
from unittest.mock import patch

# A real 1×1 JPEG fixture; server tests check transport and file boundaries.
JPEG = base64.b64decode('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwC/gA8//9k=')


class ServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        args = argparse.Namespace(host='127.0.0.1', port=0, base_url='http://192.168.1.55:8000', export_dir=cls.tmp.name, retention_hours=24)
        cls.server = make_server(args)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()
        cls.tmp.cleanup()

    def request(self, method, path, body=None, headers=None):
        with closing(http.client.HTTPConnection('127.0.0.1', self.server.server_port, timeout=5)) as c:
            c.request(method, path, body=body, headers=headers or {})
            r = c.getresponse()
            return r.status, dict(r.getheaders()), r.read()

    def test_app_and_modules(self):
        for path in ['/', '/src/main.js', '/config/assets-config.js', '/assets/vendor/qrcode.min.js', '/assets/branding/kernel-crew-logo.png', '/assets/fonts/tajawal-bold.ttf']:
            status, _, data = self.request('GET', path)
            self.assertEqual(status, 200, path)
            self.assertGreater(len(data), 0)

    def test_upload_download_exact_bytes(self):
        status, _, data = self.request('POST', '/api/upload', JPEG, {'Content-Type': 'image/jpeg'})
        self.assertEqual(status, 201)
        record = json.loads(data)
        self.assertTrue(record['url'].startswith('http://192.168.1.55:8000/photo/'))
        self.assertTrue(record['baseUrlExplicit'])
        status, headers, downloaded = self.request('GET', '/download/' + record['id'])
        self.assertEqual(status, 200)
        self.assertEqual(downloaded, JPEG)
        self.assertEqual(headers['Content-Type'], 'image/jpeg')
        self.assertIn('attachment;', headers['Content-Disposition'])
        self.assertEqual(int(headers['Content-Length']), len(JPEG))

    def test_phone_page_preview_and_download(self):
        _, _, data = self.request('POST', '/api/upload', JPEG, {'Content-Type': 'image/jpeg'})
        name = json.loads(data)['id']
        status, headers, body = self.request('GET', '/photo/' + name)
        self.assertEqual(status, 200)
        self.assertIn('text/html', headers['Content-Type'])
        self.assertIn(('/image/' + name).encode(), body)
        self.assertIn(('/download/' + name).encode(), body)
        self.assertIn('تنزيل الصورة'.encode(), body)
        status, headers, body = self.request('GET', '/image/' + name)
        self.assertEqual((status, body), (200, JPEG))
        self.assertIn('inline;', headers['Content-Disposition'])
        status, headers, body = self.request('HEAD', '/photo/' + name)
        self.assertEqual((status, body), (200, b''))
        self.assertGreater(int(headers['Content-Length']), 0)

    def test_missing_phone_image_and_traversal(self):
        status, _, body = self.request('GET', '/photo/' + '0'*32 + '.jpg')
        self.assertEqual(status, 404)
        self.assertIn('الصورة لم تعد متاحة'.encode(), body)
        for path in ['/photo/../../server.py', '/image/../../server.py', '/photo/<script>.jpg']:
            self.assertEqual(self.request('GET', path)[0], 404)

    @patch('server.sys.platform', 'linux')
    @patch('server.subprocess.run')
    def test_wifi_preferred_over_vpn_and_ethernet(self, run):
        run.return_value.stdout = json.dumps([
            {'ifname': name, 'addr_info': [{'scope': 'global', 'family': 'inet', 'local': ip}]}
            for name, ip in [('tun0', '10.8.0.2'), ('docker0', '172.17.0.1'),
                             ('enp1s0', '10.0.0.10'), ('wlp2s0', '192.168.1.20')]])
        self.assertEqual(lan_ip(), '192.168.1.20')

    @patch('server.sys.platform', 'win32')
    @patch('server.subprocess.run')
    def test_windows_physical_wifi_avoids_vpn_default_route(self, run):
        run.return_value.stdout = '\ufeff' + json.dumps([
            {'name': 'Ethernet', 'address': '10.0.0.4', 'wifi': False},
            {'name': 'Wi-Fi', 'address': '192.168.1.90', 'wifi': True},
            {'name': 'Wi-Fi', 'address': '169.254.2.3', 'wifi': True}])
        with patch('server.socket.socket') as route:
            self.assertEqual(lan_ip(), '192.168.1.90')
            route.assert_not_called()
        self.assertIn('Get-NetAdapter -Physical', run.call_args.args[0][-1])
        self.assertEqual(run.call_count, 1)

    @patch('server.sys.platform', 'win32')
    @patch('server.subprocess.run')
    def test_windows_single_adapter_json(self, run):
        run.return_value.stdout = json.dumps({'name': 'Wi-Fi', 'address': '192.168.8.2', 'wifi': True})
        self.assertEqual(lan_ip(), '192.168.8.2')

    @patch('server.sys.platform', 'darwin')
    @patch('server.subprocess.run')
    def test_mac_ignores_vpn_and_inactive_adapters(self, run):
        run.return_value.stdout = '''utun0: flags=1
    inet 10.8.0.2 netmask 0xffffff00
    status: active
en0: flags=1
    inet 192.168.1.60 netmask 0xffffff00
    status: active
en1: flags=1
    inet 192.168.99.2 netmask 0xffffff00
    status: inactive
'''
        self.assertEqual(lan_ip(), '192.168.1.60')

    def test_connection_page_and_network_candidates(self):
        status, _, body = self.request('GET', '/connect')
        self.assertEqual(status, 200)
        self.assertIn('اتصال الهاتف جاهز'.encode(), body)
        self.assertIn(b'kernel-crew-logo.png', body)
        _, _, body = self.request('GET', '/api/config')
        self.assertIsInstance(json.loads(body)['networkCandidates'], list)

    @patch('server.lan_interfaces', return_value=[{'name': 'Wi-Fi', 'address': '192.168.7.5', 'priority': 0}])
    def test_auto_server_port_and_adapters_match(self, discover):
        args = argparse.Namespace(host='127.0.0.1', port=0, base_url='', export_dir=self.tmp.name, retention_hours=24)
        server = make_server(args)
        try:
            self.assertEqual(server.base_url, f'http://192.168.7.5:{server.server_port}')
            self.assertEqual(server.network_candidates[0]['baseUrl'], server.base_url)
        finally:
            server.server_close()

    def test_bad_image_rejected(self):
        for body in [b'not a jpeg', b'\xff\xd8\xfftruncated']:
            self.assertEqual(self.request('POST', '/api/upload', body, {'Content-Type': 'image/jpeg'})[0], 400)

    def test_wrong_type_rejected(self):
        self.assertEqual(self.request('POST', '/api/upload', b'<svg/>', {'Content-Type': 'image/svg+xml'})[0], 415)

    def test_cross_origin_rejected(self):
        self.assertEqual(self.request('POST', '/api/upload', JPEG, {'Content-Type': 'image/jpeg', 'Origin': 'http://other.example'})[0], 403)

    def test_upload_limit(self):
        self.assertEqual(self.request('POST', '/api/upload', b'', {'Content-Type': 'image/jpeg', 'Content-Length': '6000000'})[0], 413)

    def test_private_source_and_traversal(self):
        for path in ['/server.py', '/README.md', '/exports/', '/assets/', '/config/../../server.py', '/download/../../server.py', '/assets/%2e%2e/%2e%2e/server.py']:
            self.assertEqual(self.request('GET', path)[0], 404, path)

    def test_unknown_api(self):
        self.assertEqual(self.request('POST', '/api/nope', b'')[0], 404)
        self.assertEqual(self.request('GET', '/download/' + '0'*32 + '.jpg')[0], 404)

    def test_config_override(self):
        status, _, body = self.request('GET', '/api/config')
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(body)['baseUrl'], 'http://192.168.1.55:8000')

    def test_head(self):
        status, headers, body = self.request('HEAD', '/')
        self.assertEqual(status, 200)
        self.assertEqual(body, b'')
        self.assertGreater(int(headers['Content-Length']), 0)

    def test_retention(self):
        stale = Path(self.tmp.name) / ('1'*32 + '.jpg')
        fresh = Path(self.tmp.name) / ('2'*32 + '.jpg')
        other = Path(self.tmp.name) / 'keep.txt'
        for p in (stale, fresh, other):
            p.write_bytes(JPEG)
        os.utime(stale, (time.time()-90000, time.time()-90000))
        self.server.last_prune = 0
        self.server.prune_exports()
        self.assertFalse(stale.exists())
        self.assertTrue(fresh.exists())
        self.assertTrue(other.exists())


if __name__ == '__main__':
    unittest.main()
