# Azkar Bot

> /azkar shows the morning or evening adhkar in a clean layout (text, count and source). With /azkar-setup you enable a daily automatic post in a channel of your choice: morning adhkar in the morning and evening adhkar in the evening, in your timezone. The lists are easy to edit and data lives in azkar.json.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/azkar-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/azkar_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Discord` `Bot` `JavaScript` `Node.js` `discord.js` `Slash Commands` `Dark Studio` `Azkar` `Islamic` `Scheduler` `Utility`

## 🚀 Setup
1. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
2. Create a bot in the Discord Developer Portal and copy its token
3. Invite it to your server with the `bot` and `applications.commands` scopes
4. Set the token in `DISCORD_TOKEN` (no special intents needed)
5. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
6. Start it with the {{Run command}}
7. Try `/azkar` to show the adhkar for the current time
8. `/azkar-setup` (admins) picks the channel and enables the daily post
9. Optional: change `TZ_OFFSET`, `MORNING_HOUR` and `EVENING_HOUR` in `.env`

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
2. أنشئ بوتًا من Discord Developer Portal وانسخ التوكن
3. ادعُ البوت للسيرفر بصلاحيتي `bot` و`applications.commands`
4. أضف التوكن إلى `DISCORD_TOKEN` (ما يحتاج Intents خاصة)
5. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
6. شغّل المشروع عن طريق {{أمر التشغيل}}
7. جرّب `/azkar` لعرض الأذكار حسب الوقت
8. `/azkar-setup` (للإدارة) لتحديد الروم وتفعيل النشر التلقائي
9. اختياري: غيّر `TZ_OFFSET` و `MORNING_HOUR` و `EVENING_HOUR` من `.env`

## 📝 بالعربي

**بوت أذكار الصباح والمساء**

الأمر /azkar يعرض أذكار الصباح أو المساء بشكل منظم (النص والعدد والمصدر)، وبالأمر /azkar-setup تفعّل النشر التلقائي اليومي بروم تحدده: أذكار الصباح بالصباح وأذكار المساء بالمساء حسب توقيتك. القوائم سهلة التعديل، والبيانات بملف azkar.json.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/azkar-bot/releases)
