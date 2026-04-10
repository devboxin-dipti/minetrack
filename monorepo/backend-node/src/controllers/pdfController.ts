import { Request, Response } from 'express';
import { generateDailyReportPdf } from '../services/pdfService';
import { sendTelegramMessage, sendWhatsAppMessage } from '../services/messagingService';
import { canAccessSite } from '../services/siteAccessService';
import { StatusCodes } from '../constants/api';

export async function getDailyReportPdf(req: Request, res: Response): Promise<void> {
  const siteId = parseInt(String(req.query.site_id ?? ''), 10);
  const date = String(req.query.date ?? '');
  const u = req.authUser!;
  if (!siteId || !date || !canAccessSite(u.siteIds, siteId, u.role)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'site_id and date required' });
    return;
  }
  try {
    const buf = await generateDailyReportPdf({ siteId, date });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="daily-report-${siteId}-${date}.pdf"`);
    res.send(buf);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'PDF failed';
    res.status(StatusCodes.SERVICE_UNAVAILABLE).json({ error: msg });
  }
}

export async function postSendWhatsapp(req: Request, res: Response): Promise<void> {
  const to = String(req.body?.to ?? '');
  const message = String(req.body?.message ?? '');
  const r = await sendWhatsAppMessage(to, message);
  res.json({ ok: r.ok });
}

export async function postSendTelegram(req: Request, res: Response): Promise<void> {
  const chatId = String(req.body?.chat_id ?? '');
  const text = String(req.body?.text ?? '');
  if (!chatId || !text) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'chat_id and text required' });
    return;
  }
  const r = await sendTelegramMessage(chatId, text);
  res.json({ ok: r.ok });
}
