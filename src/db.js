// D1 helpers shared by the Worker routes.
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS cards (id TEXT PRIMARY KEY, owner TEXT NOT NULL, version INTEGER NOT NULL, content TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS replies (id INTEGER PRIMARY KEY, card TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, message TEXT NOT NULL, guests INTEGER NOT NULL, created INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS card_replies ON replies(card, kind, id)',
  'CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, mime TEXT NOT NULL, data TEXT NOT NULL, size INTEGER NOT NULL, created_at TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS media_parts (media_id TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (media_id, idx))',
  'CREATE TABLE IF NOT EXISTS card_slugs (slug TEXT PRIMARY KEY, card_id TEXT NOT NULL UNIQUE)',
  'CREATE TABLE IF NOT EXISTS quiz_plays (id INTEGER PRIMARY KEY, card TEXT NOT NULL, name TEXT NOT NULL, score INTEGER NOT NULL, elapsed INTEGER NOT NULL, detail TEXT NOT NULL, created INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS card_quiz ON quiz_plays(card, id)',
  'CREATE TABLE IF NOT EXISTS card_credentials (login TEXT PRIMARY KEY, card_id TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, salt TEXT NOT NULL, iterations INTEGER NOT NULL, failed_attempts INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0)',
];

const readyByDb = new WeakMap();

// Create tables once per D1 instance so an empty D1 database works with no manual SQL.
export function database(env) {
  const db = env.DB;
  if (!db) throw new StoreError('D1 binding "DB" is missing');
  let ready = readyByDb.get(db);
  if (!ready) {
    ready = db.batch(SCHEMA.map(sql => db.prepare(sql))).catch(err => {
      readyByDb.delete(db);
      throw err;
    });
    readyByDb.set(db, ready);
  }
  return ready.then(() => db);
}

export const RESERVED_SLUGS = new Set([
  'api', 'cover', 'assets', 'fonts', 'vendor', 'index', 'app', 'style', 'model', 'invite', 'panels',
  'extras', 'garden', 'music', 'store', 'motion', 'i18n', 'location', 'stickers', 'samples', 'assistant',
  'cutout', 'typography', 'favicon', 'robots', 'sitemap', 'admin', 'edit', 'new', 'login', 'logout', 'slugs',
]);

export const SHARE_RATIO_META = {
  '기본': { w: 0, h: 0 },
  '세로': { w: 600, h: 800 },
  '정사각': { w: 800, h: 800 },
  '가로': { w: 800, h: 600 },
  '2:1': { w: 800, h: 400 },
};

export function validateSlug(raw) {
  const slug = String(raw ?? '').trim().toLowerCase();
  if (!slug) return { valid: true, slug: '', error: '' };
  if (slug.length < 2 || slug.length > 40) return { valid: false, slug, error: 'URL 경로는 2~40자로 입력해 주세요.' };
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/.test(slug)) return { valid: false, slug, error: '영문 소문자, 숫자, 하이픈(-)만 사용할 수 있고 처음과 끝은 영문 또는 숫자여야 해요.' };
  if (RESERVED_SLUGS.has(slug)) return { valid: false, slug, error: '예약된 경로라 사용할 수 없어요. 다른 이름을 입력해 주세요.' };
  return { valid: true, slug, error: '' };
}

export function cleanDateYmd(raw) {
  const s = String(raw ?? '').trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '';
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (Number.isNaN(+dt) || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return '';
  return s;
}

export function todayKstYmd(now = Date.now()) {
  return new Date(now).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
}

export function isRsvpDeadlinePassed(deadline, today = todayKstYmd()) {
  const d = cleanDateYmd(deadline);
  if (!d) return false;
  const t = cleanDateYmd(today);
  if (!t) return false;
  return t > d;
}

// Resolve a card by its random id or custom slug (id takes precedence for backward compatibility).
export async function resolveCard(db, ref) {
  if (!ref) return null;
  const direct = await db.prepare('SELECT * FROM cards WHERE id=?').bind(ref).first();
  if (direct) return direct;
  const slug = String(ref).trim().toLowerCase();
  if (!slug || !/^[a-z0-9][a-z0-9-]{0,38}[a-z0-9]$/.test(slug)) return null;
  return await db.prepare('SELECT c.* FROM cards c JOIN card_slugs s ON c.id = s.card_id WHERE s.slug=?').bind(slug).first();
}

export class StoreError extends Error {}
export class InputError extends Error {}

export const SECURITY_HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };

export function json(code, obj, extra = {}) {
  return new Response(JSON.stringify(obj), {
    status: code,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY_HEADERS, ...extra },
  });
}

export function token(bytes) {
  const raw = crypto.getRandomValues(new Uint8Array(bytes));
  return toBase64(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function sameSecret(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

// Workers WebCrypto PBKDF2 is capped at 100,000 iterations in production.
export const PBKDF2_ITERATIONS = 100_000;
export const LOGIN_LOCK_MS = 5 * 60 * 1000;
export const LOGIN_MAX_FAILS = 5;

export function normalizeLogin(raw) {
  return String(raw ?? '').trim().toLowerCase();
}

export function validateLogin(raw) {
  const login = normalizeLogin(raw);
  if (!login) return { valid: false, login, error: '관리자 이름을 입력해 주세요.' };
  if (login.length < 2 || login.length > 30) return { valid: false, login, error: '관리자 이름은 2~30자로 입력해 주세요.' };
  if (!/^[0-9a-z가-힣]+$/.test(login)) return { valid: false, login, error: '관리자 이름은 한글, 영문, 숫자만 사용할 수 있어요.' };
  return { valid: true, login, error: '' };
}

export function validatePassword(raw) {
  const password = String(raw ?? '');
  if (password.length < 6) return { valid: false, error: '비밀번호는 6자 이상이어야 해요.' };
  if (password.length > 72) return { valid: false, error: '비밀번호가 너무 길어요.' };
  return { valid: true, error: '' };
}

export function randomSalt() {
  return crypto.getRandomValues(new Uint8Array(16));
}

export async function hashPassword(password, saltBytes, iterations = PBKDF2_ITERATIONS) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(password ?? '')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations }, key, 256);
  return toBase64(new Uint8Array(bits));
}

export function toBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function fromBase64(text) {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(text) || text.length % 4) throw new InputError('bad base64');
  const s = atob(text), out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

// Python truthiness, so settings behave exactly like the original server.
export const truthy = v => Array.isArray(v) ? v.length > 0 : v && typeof v === 'object' ? Object.keys(v).length > 0 : Boolean(v);

const MEDIA_PATH = /^\/api\/media\/([A-Za-z0-9_-]{16,64})$/;

// Read one stored media item (inline row or split parts).
export async function readMedia(db, id) {
  const row = await db.prepare('SELECT mime, data, size FROM media WHERE id=?').bind(id).first();
  if (!row) return null;
  let data = row.data;
  if (!data) {
    const { results } = await db.prepare('SELECT data FROM media_parts WHERE media_id=? ORDER BY idx').bind(id).all();
    data = results.map(r => r.data).join('');
  }
  return { mime: row.mime, bytes: fromBase64(data) };
}

// Resolve an image reference stored in a card (legacy data URL or /api/media/<id>).
export async function imageBytes(db, src) {
  if (typeof src !== 'string') return null;
  const inline = src.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (inline) {
    try { return { mime: inline[1], bytes: fromBase64(inline[2]) }; } catch { return null; }
  }
  const ref = src.match(MEDIA_PATH);
  if (!ref) return null;
  const media = await readMedia(db, ref[1]);
  return media && media.mime.startsWith('image/') ? media : null;
}
