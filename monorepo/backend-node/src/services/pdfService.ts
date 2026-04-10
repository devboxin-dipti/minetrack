/**
 * Daily report PDF — HTML → PDF via puppeteer-core (set PUPPETEER_EXECUTABLE_PATH to Chrome/Chromium).
 */

import puppeteer from 'puppeteer-core';
import { config } from '../config';
import { Site } from '../models';

const HINDI_FOOTNOTE =
  'यह रिपोर्ट सेव करते ही इसी फारमेट में पीडीएफ बनके व्हाट्सप या टेलीग्राम में सेंड हो जाये।';

function buildHtml(siteName: string, date: string): string {
  return `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="utf-8"/>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;700&display=swap');
    body { font-family: 'Noto Sans Devanagari', sans-serif; font-size: 11px; padding: 16px; color: #111; }
    h1 { font-size: 18px; margin-bottom: 8px; }
    .meta { margin-bottom: 16px; }
    .page { page-break-after: always; }
    .footer { margin-top: 24px; font-size: 10px; color: #333; border-top: 1px solid #ccc; padding-top: 8px; }
  </style>
</head>
<body>
  <div class="page">
    <h1>दैनिक रिपोर्ट — सारांश</h1>
    <div class="meta"><strong>साइट:</strong> ${escapeHtml(siteName)} &nbsp;|&nbsp; <strong>दिनांक:</strong> ${escapeHtml(
    date
  )}</div>
    <p>पृष्ठ 1: मास्टर सारांश (विस्तृत टेबल अनुबंध के अनुसार भरें)</p>
  </div>
  <div class="page"><h1>पृष्ठ 2 — उपस्थिति</h1><p>स्टाफ उपस्थिति विवरण</p></div>
  <div class="page"><h1>पृष्ठ 3 — वाहन कार्य रिपोर्ट</h1></div>
  <div class="page"><h1>पृष्ठ 4 — मशीन कार्य रिपोर्ट</h1></div>
  <div class="page"><h1>पृष्ठ 5 — खान दैनिक रिपोर्ट</h1></div>
  <div class="page"><h1>पृष्ठ 6 — क्रशर साइट रिपोर्ट</h1></div>
  <div class="page"><h1>पृष्ठ 7 — डीजल टैंकर</h1></div>
  <div class="page"><h1>पृष्ठ 8 — मेंटेनेंस (तेल)</h1></div>
  <div class="footer">${HINDI_FOOTNOTE}</div>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function generateDailyReportPdf(params: { siteId: number; date: string }): Promise<Buffer> {
  const site = await Site.findByPk(params.siteId);
  const siteName = site?.name ?? `Site ${params.siteId}`;
  const html = buildHtml(siteName, params.date);

  if (!config.puppeteerExecutablePath) {
    throw new Error(
      'PUPPETEER_EXECUTABLE_PATH is not set. Set it to chrome.exe or chromium for PDF generation.'
    );
  }

  const browser = await puppeteer.launch({
    executablePath: config.puppeteerExecutablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const buf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
    });
    return Buffer.from(buf);
  } finally {
    await browser.close();
  }
}

export async function generateDailyReportPdfOrThrow(params: {
  siteId: number;
  date: string;
}): Promise<Buffer | null> {
  try {
    return await generateDailyReportPdf(params);
  } catch {
    return null;
  }
}
