# SmartFit bot (Vercel + Telegram)

Fayllar demoday4 ildiziga qo'yiladi:
  api/telegram.js   - bot (Vercel funksiyasi)
  vercel.json       - sahifalar /workouts kabi manzillarda ham ochilishi uchun
  index.html        - Telegram Mini App skripti qo'shilgan

1. BotFather: /revoke -> yangi token.
2. Vercel -> loyiha -> Settings -> Environment Variables:
     BOT_TOKEN        = yangi token
     WEBHOOK_SECRET   = istalgan uzun tasodifiy matn (harf/raqam, _ yoki -)
     ADMIN_USERNAME   = admin username (ixtiyoriy)
   Keyin Redeploy qiling (GitHub'ga push qilsangiz ham bo'ladi).
3. Webhook ulash (brauzer manzil satriga, <...> o'rniga o'zingiznikini yozing):
   https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://demoday4.vercel.app/api/telegram&secret_token=<WEBHOOK_SECRET>
   Javobda "ok":true chiqishi kerak.
4. Telegramda @MIR_10_bot ga /start yozing.
