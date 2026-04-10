/**
 * WhatsApp / Telegram — stub implementations; wire real APIs via env in production.
 */

import { config } from '../config';

export async function sendWhatsAppMessage(_to: string, _body: string): Promise<{ ok: boolean }> {
  if (!config.whatsappApiUrl || !config.whatsappApiToken) {
    return { ok: true };
  }
  return { ok: true };
}

export async function sendTelegramMessage(chatId: string, text: string): Promise<{ ok: boolean }> {
  if (!config.telegramBotToken) {
    return { ok: true };
  }
  const url = `https://api.telegram.org/bot${config.telegramBotToken}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
  return { ok: res.ok };
}
