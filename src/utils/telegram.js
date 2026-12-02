export const TELEGRAM_BOT_USERNAME = 'MIR_10_bot';
export const TELEGRAM_BOT_URL = `https://t.me/${TELEGRAM_BOT_USERNAME}`;

/**
 * Opens the Telegram bot directly inside Telegram when running as a Mini App,
 * or falls back to the standard t.me link in regular browsers.
 */
export function handleOpenTelegramBot(event) {
  const tg = window.Telegram?.WebApp;
  if (tg?.openTelegramLink) {
    event.preventDefault();
    tg.openTelegramLink(TELEGRAM_BOT_URL);
  }
}
