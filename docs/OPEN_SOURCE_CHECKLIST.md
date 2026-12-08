# قائمة تجهيز المستودع المفتوح

## قبل أول رفع

- [x] اختير ترخيص MIT للكود والتوثيق باسم CodeFather-xe.
- [x] استُثنيت الرسوم والشعارات من MIT بوضوح في `ASSETS_LICENSE.md`.
- [ ] تأكد من امتلاك حق توزيع أصول الشخصيات والعلامات التجارية، أو استبدلها بأصول أصلية قابلة للترخيص.
- [ ] راجع `THIRD_PARTY_NOTICES.md` والتراخيص داخل `assets/`.
- [ ] تأكد أن `exports/` غير مضاف إلى Git؛ قد يحتوي صورًا أو أسماء من الفعالية.
- [ ] ابحث عن مفاتيح API وكلمات المرور والروابط الخاصة قبل commit.
- [x] استُبدل اسم المستخدم في أمثلة README وCONTRIBUTING باسم حساب GitHub.
- [ ] شغّل اختبارات Python وJavaScript.
- [ ] اختبر إنشاء صورة وفتحها من هاتف حقيقي على الشبكة نفسها.

## فحص الملفات التي ستُنشر

بعد `git add .` وقبل commit:

```bash
git status --short
git diff --cached --stat
git ls-files exports
```

يجب ألا يعرض الأمر الأخير صورًا. يمكن البحث عن أسماء شائعة للأسرار:

```bash
git grep -n -Ei 'api[_-]?secret|private[_-]?key|password|cloudinary_url'
```

راجع النتائج يدويًا؛ ظهور اسم إعداد لا يعني دائمًا وجود سر فعلي.

## إنشاء المستودع

1. أنشئ مستودعًا فارغًا باسم `smurf-dressup` في حسابك على GitHub.
2. لا تطلب من GitHub إنشاء README أو `.gitignore` لأنهما موجودان محليًا.
3. من مجلد المشروع نفّذ:

```bash
git init
git add .
git commit -m "Initial open-source release"
git branch -M main
git remote add origin https://github.com/CodeFather-xe/smurf-dressup.git
git push -u origin main
```

## إعدادات GitHub المقترحة

- أضف وصفًا قصيرًا وموضوعات مثل `javascript`, `python`, `canvas`, `arabic`, `qr-code`.
- فعّل Issues وDiscussions إذا كنت تريد استقبال الأفكار والأسئلة.
- أضف حماية لفرع `main` واطلب نجاح الاختبارات قبل الدمج عند إضافة CI.
- أنشئ Release للإصدارات المستقرة واربطه بـ`CHANGELOG.md`.
- لا تستخدم GitHub Pages وحده للوضع المحلي الكامل؛ التطبيق يحتاج نقاط نهاية Python لرفع الصور. يمكن نشر الواجهة والخادم على منصة تدعم Python أو استخدام Cloudinary وفق الإعدادات.

## قرار الترخيص

الكود والتوثيق متاحان بموجب MIT. الأصول البصرية والشعارات مستثناة وفق `ASSETS_LICENSE.md`، ولا يحل ترخيص الكود تلقائيًا حقوق الشخصيات والعلامات التجارية. ما زال التحقق من حق توزيع كل أصل بصري مطلوبًا قبل الإعلان العام أو إعادة التوزيع.
