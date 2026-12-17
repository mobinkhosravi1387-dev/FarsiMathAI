# راه‌اندازی هوش مصنوعی ریاضی‌یار

## ۱) ساخت کلید Gemini
1. وارد https://aistudio.google.com/apikey شو.
2. یک API key بساز و کپی کن.
3. کلید را در سایت، چت یا مخزن GitHub قرار نده. دسترسی مدل و سهمیه/هزینه تابع شرایط Google و منطقه است.

## ۲) ساخت Worker در Cloudflare
1. وارد https://dash.cloudflare.com/ شو.
2. از **Workers & Pages** گزینه **Create → Create Worker** را بزن.
3. نامی مثل `riazi-yar-api` بده و Deploy را بزن.
4. **Edit code** را باز کن؛ تمام کد `worker.js` این بسته را جایگزین کد پیش‌فرض کن و Deploy بزن.

## ۳) ذخیره امن کلید
1. در صفحه Worker به **Settings → Variables and Secrets** برو.
2. یک Secret با نام دقیق `GEMINI_API_KEY` بساز و کلید Google را به‌عنوان مقدار قرار بده.
3. ذخیره کن و در صورت درخواست Deploy مجدد کن.

مدل پیش‌فرض `gemini-3.8-flash` است. در صورت نیاز می‌توانی متغیر معمولی `GEMINI_MODEL` را هم تعریف کنی.

## ۴) اتصال سایت
1. آدرس Worker شبیه `https://riazi-yar-api.<your-subdomain>.workers.dev` را کپی کن.
2. سایت https://mobinkhosravi1387-dev.github.io/FarsiMathAI/ را باز کن.
3. وارد تنظیمات شو و آدرس Worker را در قسمت Endpoint وارد کن.
4. اگر فیلد API Key در نسخه فعلی سایت نمایش داده می‌شود، آن را خالی بگذار؛ کلید فقط باید در Cloudflare باشد.
5. این سؤال را آزمایش کن: `معادله ۳x + ۵ = ۲۰ را حل کن.`

برای بررسی سلامت Worker، آدرس آن را در مرورگر باز کن؛ باید JSON شامل `"ok":true` نمایش داده شود.

## نکات امنیتی
- کلید Gemini را فقط در Secretهای Cloudflare ذخیره کن.
- CORS به‌تنهایی جلوی درخواست مستقیم را نمی‌گیرد. قبل از استفاده عمومی، در Cloudflare برای Worker محدودیت نرخ (Rate Limiting) فعال کن و سقف مصرف/هزینه را در Google بررسی کن.
- حداکثر اندازه تصویر پنج مگابایت است.
- پاسخ مدل ممکن است اشتباه باشد؛ پاسخ‌های مهم را بررسی کن.
