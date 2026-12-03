// Vercel serverless function: Telegram bot webhook
// Endpoint: https://demoday4.vercel.app/api/telegram
const TOKEN = process.env.BOT_TOKEN;
const SECRET = process.env.WEBHOOK_SECRET;
const ADMIN = process.env.ADMIN_USERNAME;
const ADMIN_NAME = process.env.ADMIN_NAME || 'Mirsolih Mirsobitov';
const ADMIN_PHONE = process.env.ADMIN_PHONE || '+998 97 740 60 67';
const APP = (process.env.APP_URL || 'https://demoday4.vercel.app').replace(/\/$/, '');

const tg = (method, body) =>
  fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then((r) => r.json());

const keyboard = {
  keyboard: [
    [{ text: 'SmartFit ilovasini ochish 🏋️', web_app: { url: APP } }],
    [
      { text: 'Mashqlar 💪', web_app: { url: `${APP}/workouts` } },
      { text: 'Ovqatlanish 🍽', web_app: { url: `${APP}/nutrition` } },
    ],
    [
      { text: 'Natijalar 📈', web_app: { url: `${APP}/progress` } },
      { text: 'Kaloriya hisoblash 🧮', web_app: { url: `${APP}/calorie-calculator` } },
    ],
    [{ text: 'Admin 📬' }, { text: 'Yordam ℹ️' }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

const WELCOME =
  'Salom! SmartFit botiga xush kelibsiz 💪\n\nPastdagi tugmalar orqali ilovani Telegram ichida ochishingiz mumkin.';

const HELP =
  'Qanday foydalanish:\n' +
  '• "SmartFit ilovasini ochish" tugmasi ilovani Telegram ichida ochadi\n' +
  '• Mashqlar, ovqatlanish va natijalar bo\'limlariga tezkor tugmalar bor\n' +
  '• Savol bo\'lsa, "Admin" tugmasini bosing';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).send('SmartFit bot ishlayapti');
  }

  if (SECRET && req.headers['x-telegram-bot-api-secret-token'] !== SECRET) {
    return res.status(401).send('unauthorized');
  }

  if (!TOKEN) {
    console.error('BOT_TOKEN environment variable is not set');
    return res.status(200).json({ ok: false, error: 'BOT_TOKEN missing' });
  }

  try {
    const update = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const msg = update?.message;
    const chatId = msg?.chat?.id;
    const text = (msg?.text || '').trim();

    if (chatId) {
      if (text.startsWith('/start')) {
        await tg('setChatMenuButton', {
          chat_id: chatId,
          menu_button: { type: 'web_app', text: 'SmartFit', web_app: { url: APP } },
        });
        await tg('sendMessage', { chat_id: chatId, text: WELCOME, reply_markup: keyboard });
      } else if (text.startsWith('/help') || text.startsWith('Yordam')) {
        await tg('sendMessage', { chat_id: chatId, text: HELP, reply_markup: keyboard });
      } else if (text.startsWith('Admin')) {
        const lines = [
          "Admin ma'lumotlari:",
          `Ismi: ${ADMIN_NAME}`,
          `Telefon raqami: ${ADMIN_PHONE}`,
        ];
        if (ADMIN) {
          lines.push(`Telegram: https://t.me/${ADMIN.replace('@', '')}`);
        }
        await tg('sendMessage', {
          chat_id: chatId,
          text: lines.join('\n'),
          reply_markup: keyboard,
        });
      } else if (text) {
        await tg('sendMessage', {
          chat_id: chatId,
          text: 'Pastdagi tugmalardan birini tanlang 👇',
          reply_markup: keyboard,
        });
      }
    }
  } catch (err) {
    console.error('bot xatosi:', err);
  }

  return res.status(200).json({ ok: true });
}
