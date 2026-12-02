import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load .env.local or .env before importing api/telegram.js (which reads process.env at module load)
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(rootDir, envFile);
  if (!fs.existsSync(fullPath)) continue;
  for (const rawLine of fs.readFileSync(fullPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error('Xato: BOT_TOKEN topilmadi (.env.local fayliga BOT_TOKEN=... yozing).');
  process.exit(1);
}

const { default: handler } = await import('../api/telegram.js');

const tgGet = async (method, params = {}) => {
  const url = new URL(`https://api.telegram.org/bot${TOKEN}/${method}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) url.searchParams.set(k, String(v));
  }
  const res = await fetch(url);
  return res.json();
};

const createFakeRes = () => ({
  statusCode: 200,
  status(code) {
    this.statusCode = code;
    return this;
  },
  send() {
    return this;
  },
  json() {
    return this;
  },
});

async function main() {
  const me = await tgGet('getMe');
  if (!me.ok) {
    throw new Error(`getMe xatosi: ${JSON.stringify(me)}`);
  }

  // Polling requires no active webhook
  await tgGet('deleteWebhook', { drop_pending_updates: false });
  console.log(`SmartFit bot ishga tushdi: @${me.result.username} (Mini App: ${process.env.APP_URL || 'https://demoday4.vercel.app'})`);

  let offset = 0;
  while (true) {
    try {
      const data = await tgGet('getUpdates', {
        offset,
        timeout: 25,
        allowed_updates: JSON.stringify(['message']),
      });

      if (!data.ok) {
        console.error('getUpdates xatosi:', data);
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }

      for (const update of data.result) {
        offset = update.update_id + 1;
        await handler({ method: 'POST', headers: {}, body: update }, createFakeRes());
      }
    } catch (err) {
      console.error('Polling xatosi:', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

main().catch((err) => {
  console.error('Bot ishga tushmadi:', err);
  process.exit(1);
});
