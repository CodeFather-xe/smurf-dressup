# تشغيل المشروع على Linux

## المتطلبات

- Python 3.9 أو أحدث.
- متصفح حديث مثل Firefox أو Chromium.
- لا تحتاج إلى pip أو npm لتشغيل التطبيق.

تحقق من Python:

```bash
python3 --version
```

على Fedora:

```bash
sudo dnf install python3
```

على Ubuntu أو Debian:

```bash
sudo apt install python3
```

## التشغيل

من داخل مجلد المشروع:

```bash
./start-linux.sh
```

إذا ظهرت رسالة `Permission denied` نفّذ مرة واحدة:

```bash
chmod +x start-linux.sh
./start-linux.sh
```

يمكن تمرير خيارات الخادم إلى الملف نفسه:

```bash
./start-linux.sh --port 8080
```

أو تشغيل Python مباشرة:

```bash
python3 server.py
```

افتح `http://localhost:8000`، واترك الطرفية مفتوحة. لإيقاف الخادم اضغط `Ctrl+C`.

## استخدام الهاتف

يعرض الخادم عنواناً شبيهاً بـ:

```text
http://192.168.1.20:8000/connect
```

افتح العنوان الفعلي الظاهر لديك من الهاتف، بعد توصيله بالشبكة نفسها. لا تستخدم `localhost` على الهاتف. راجع [دليل ربط الهاتف](../PHONE_CONNECTION_AR.md) لبقية الخطوات.

## الجدار الناري

لا تفتح المنفذ إلا على شبكة موثوقة، وأغلقه بعد الفعالية.

### Fedora وfirewalld

اعرف المنطقة النشطة:

```bash
sudo firewall-cmd --get-active-zones
```

افتح المنفذ مؤقتاً في المنطقة المناسبة:

```bash
sudo firewall-cmd --zone=FedoraWorkstation --add-port=8000/tcp
```

أغلقه بعد الانتهاء:

```bash
sudo firewall-cmd --zone=FedoraWorkstation --remove-port=8000/tcp
```

استبدل `FedoraWorkstation` باسم المنطقة التي ظهر فيها اتصال Wi-Fi.

### Ubuntu وUFW

إذا كان UFW مفعّلاً، اسمح من شبكتك المحلية فقط. مثال لشبكة `192.168.1.0/24`:

```bash
sudo ufw allow from 192.168.1.0/24 to any port 8000 proto tcp
```

احذف القاعدة بعد الانتهاء:

```bash
sudo ufw delete allow from 192.168.1.0/24 to any port 8000 proto tcp
```

غيّر نطاق الشبكة والمنفذ بما يطابق إعدادك الفعلي.

## استكشاف الأخطاء

- `Address already in use`: أوقف النسخة السابقة أو استخدم `--port 8080`.
- لا يظهر عنوان Wi-Fi: نفّذ `ip -4 addr` وحدد عنوان المحول الذي يبدأ عادةً بـ `wl`.
- اختار الخادم عنواناً غير صحيح: استخدم `--base-url http://IP:PORT`.
- الهاتف لا يصل: أوقف VPN مؤقتاً، وتجنب Guest Wi-Fi، وتحقق من الجدار الناري وعزل العملاء في الراوتر.
