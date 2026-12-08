# تشغيل المشروع على Windows

## المتطلبات

- Windows 10 أو 11.
- Python 3.9 أو أحدث.
- متصفح حديث مثل Edge أو Chrome أو Firefox.
- لا تحتاج إلى pip أو npm لتشغيل التطبيق.

نزّل Python من الموقع الرسمي، وفعّل خيار **Add python.exe to PATH** أثناء التثبيت. تحقق داخل CMD أو PowerShell:

```cmd
py -3 --version
```

## التشغيل بالنقر المزدوج

1. فك ضغط المشروع كاملًا في مجلد عادي.
2. انقر مرتين على `start-windows.cmd`.
3. اترك النافذة السوداء مفتوحة.
4. افتح `http://localhost:8000` في المتصفح.
5. لإيقاف الخادم اضغط `Ctrl+C` داخل نافذته ثم أغلقها.

## التشغيل من الطرفية

افتح CMD أو PowerShell داخل مجلد المشروع، ثم نفّذ:

```cmd
py -3 server.py
```

لتغيير المنفذ:

```cmd
py -3 server.py --port 8080
```

إذا كان الأمر `py` غير متاح لكن `python` يعمل:

```cmd
python server.py
```

## استخدام الهاتف

يعرض الخادم عنوانًا شبيهًا بـ:

```text
http://192.168.1.20:8000/connect
```

افتح العنوان الفعلي الظاهر لديك من الهاتف بعد توصيله بالشبكة نفسها. لا تستخدم `localhost` على الهاتف. راجع [دليل ربط الهاتف](../PHONE_CONNECTION_AR.md) للخطوات التفصيلية.

## السماح عبر Windows Firewall

عند أول تشغيل قد يطلب Windows السماح لـPython بالاتصال. اسمح به على **Private networks** فقط عندما تكون الشبكة موثوقة.

إذا احتجت إلى قاعدة يدوية، افتح PowerShell كمسؤول ونفّذ:

```powershell
New-NetFirewallRule -DisplayName "Smurf Dress-Up 8000" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8000 -Profile Private -RemoteAddress LocalSubnet
```

بعد الفعالية احذفها:

```powershell
Remove-NetFirewallRule -DisplayName "Smurf Dress-Up 8000"
```

لا تطفئ الجدار الناري بالكامل. إذا استخدمت منفذًا آخر، غيّر `8000` في القاعدة والرابط.

## معرفة عنوان Wi-Fi

نفّذ:

```cmd
ipconfig
```

ابحث عن `IPv4 Address` تحت `Wireless LAN adapter Wi-Fi`. تجنب عناوين VPN وVirtualBox وWSL. يمكنك تثبيت العنوان المستخدم في QR هكذا:

```cmd
py -3 server.py --base-url http://192.168.1.20:8000
```

## استكشاف الأخطاء

- `Python was not found`: ثبّت Python وأعد فتح الطرفية.
- `Address already in use`: أوقف النسخة السابقة أو استخدم `--port 8080`.
- تحذير SmartScreen لملف CMD: افتح الطرفية وشغّل `py -3 server.py` مباشرة؛ الملف لا يثبت شيئًا ولا يحتاج صلاحية مدير.
- الهاتف لا يصل: اجعل الشبكة Private، وافصل VPN مؤقتًا، وتجنب Guest Wi-Fi، وتحقق من قاعدة الجدار الناري.
