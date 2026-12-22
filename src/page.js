// "/" serves the editor; "/?card=<id|slug>" and "/<slug>" add Open Graph tags so shared links preview nicely.
import { database, resolveCard, SHARE_RATIO_META } from './db.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

export async function handlePage(request, env, slugRef = '') {
  const next = () => env.ASSETS.fetch(request);
  const url = new URL(request.url);
  const card = slugRef || url.searchParams.get('card');
  if (!card) return next();
  let row = null;
  try {
    row = await resolveCard(await database(env), card);
  } catch (err) {
    console.error(err);
  }
  if (!row) return next();
  const data = JSON.parse(row.content);
  const title = esc(data.shareTitle || `${data.groom} ♥ ${data.bride} 결혼합니다`);
  const desc = esc(data.shareText || [data.date, data.venue].filter(Boolean).join(' · '));
  let meta = `<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">`;
  const picture = data.shareMode === '다른 사진' ? data.sharePhoto : data.coverPhoto;
  if (picture && data.shareMode !== '사진 없이') {
    meta += `<meta property="og:image" content="${url.origin}/cover/${encodeURIComponent(card)}.jpg">`;
    const dim = SHARE_RATIO_META[data.shareRatio];
    if (dim && dim.w > 0 && dim.h > 0) {
      meta += `<meta property="og:image:width" content="${dim.w}"><meta property="og:image:height" content="${dim.h}">`;
    }
    if (data.shareRatio === '2:1' || data.shareRatio === '가로') {
      meta += `<meta name="twitter:card" content="summary_large_image">`;
    }
  }
  if (slugRef) {
    meta += `<meta name="invito-card" content="${esc(slugRef)}">`;
  }
  const assetReq = slugRef ? new Request(new URL('/', request.url), { method: request.method }) : request;
  const page = await env.ASSETS.fetch(assetReq);
  const html = (await page.text()).replace('</head>', meta + '</head>');
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' },
  });
}
