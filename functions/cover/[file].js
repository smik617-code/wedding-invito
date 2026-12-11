// Share preview image: /cover/<card>.jpg
import { database, imageBytes, SECURITY_HEADERS } from '../../lib/db.js';

export async function onRequestGet({ params, env }) {
  const m = String(params.file).match(/^([A-Za-z0-9_-]{16,40})\.jpg$/);
  if (!m) return new Response('Not Found', { status: 404 });
  const db = await database(env);
  const row = await db.prepare('SELECT content FROM cards WHERE id=?').bind(m[1]).first();
  const data = row ? JSON.parse(row.content) : {};
  const mode = data.shareMode || '표지 사진';
  const picture = mode === '사진 없이' ? null : await imageBytes(db, mode === '다른 사진' ? data.sharePhoto : data.coverPhoto);
  if (!picture) return new Response('Not Found', { status: 404 });
  return new Response(picture.bytes, {
    headers: { 'Content-Type': picture.mime, 'Content-Length': String(picture.bytes.length), 'Cache-Control': 'no-cache', ...SECURITY_HEADERS },
  });
}
