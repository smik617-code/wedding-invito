// Share preview image: /cover/<card-or-slug>.jpg
import { database, imageBytes, resolveCard, SHARE_RATIO_META, SECURITY_HEADERS } from './db.js';

export async function handleCover(env, file) {
  const m = String(file).match(/^([A-Za-z0-9_-]{2,40})\.jpg$/);
  if (!m) return new Response('Not Found', { status: 404 });
  const db = await database(env);
  const row = await resolveCard(db, m[1]);
  const data = row ? JSON.parse(row.content) : {};
  const mode = data.shareMode || '표지 사진';
  const ratio = SHARE_RATIO_META[data.shareRatio] ? data.shareRatio : '기본';
  const posX = Number.isFinite(Number(data.sharePosX)) ? Math.max(0, Math.min(100, Math.round(Number(data.sharePosX)))) : 50;
  const posY = Number.isFinite(Number(data.sharePosY)) ? Math.max(0, Math.min(100, Math.round(Number(data.sharePosY)))) : 50;
  const hasCustomCrop = ratio !== '기본' || posX !== 50 || posY !== 50;
  let picture = null;
  if (mode !== '사진 없이') {
    if (hasCustomCrop && data.shareRendered) picture = await imageBytes(db, data.shareRendered);
    if (!picture) picture = await imageBytes(db, mode === '다른 사진' ? data.sharePhoto : data.coverPhoto);
  }
  if (!picture) return new Response('Not Found', { status: 404 });
  return new Response(picture.bytes, {
    headers: {
      'Content-Type': picture.mime,
      'Content-Length': String(picture.bytes.length),
      'Cache-Control': 'no-cache',
      'X-Share-Ratio': ratio,
      'X-Share-Position': `${posX}% ${posY}%`,
      ...SECURITY_HEADERS,
    },
  });
}
