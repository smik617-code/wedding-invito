// "/" serves the editor; "/?card=<id>" adds Open Graph tags so shared links preview nicely.
import { database } from '../lib/db.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const card = url.searchParams.get('card');
  if (!card) return context.next();
  let row = null;
  try {
    row = await (await database(env)).prepare('SELECT content FROM cards WHERE id=?').bind(card).first();
  } catch (err) {
    console.error(err);
  }
  if (!row) return context.next();
  const data = JSON.parse(row.content);
  const title = esc(data.shareTitle || `${data.groom} ♥ ${data.bride} 결혼합니다`);
  const desc = esc(data.shareText || [data.date, data.venue].filter(Boolean).join(' · '));
  let meta = `<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">`;
  const picture = data.shareMode === '다른 사진' ? data.sharePhoto : data.coverPhoto;
  if (picture && data.shareMode !== '사진 없이') meta += `<meta property="og:image" content="${url.origin}/cover/${encodeURIComponent(card)}.jpg">`;
  const page = await context.next();
  const html = (await page.text()).replace('</head>', meta + '</head>');
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' },
  });
}
