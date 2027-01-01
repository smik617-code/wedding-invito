// All /api/* endpoints: invitations, guest replies, media upload/serving and the assistant stub.
import { database, json, token, sameSecret, toBase64, fromBase64, truthy, readMedia, resolveCard, validateSlug, isRsvpDeadlinePassed, InputError, StoreError, SECURITY_HEADERS, PBKDF2_ITERATIONS, LOGIN_LOCK_MS, LOGIN_MAX_FAILS, validateLogin, validatePassword, randomSalt, hashPassword } from './db.js';
import { applyQuizWinRules, gradeQuiz } from '../public/model.js';

const MAX_DOCUMENT = 1_000_000;          // card JSON must stay well under D1's row limit
const MAX_IMAGE = 600 * 1024;            // one image per row
const MAX_AUDIO = 10 * 1024 * 1024;      // "내 음악" upload limit in the editor
const PART = 900_000;                    // base64 chars per stored row
const IMAGE_TYPES = /^image\/(jpeg|png|webp|gif)$/;
const AUDIO_TYPES = /^audio\/(mpeg|mp3|mp4|x-m4a|m4a|aac|ogg|wav|x-wav|wave|webm|flac)$/;
const GENERIC = '입력 내용 또는 파일 용량을 확인해 주세요.';

const GUEST_FIELDS = {
  contact: [0, 1, 2, 3, 4, 5].map(i => 'tel' + i),
  account: ['accounts'], location: ['address', 'directions', 'venuePhone', 'mapEmbed', 'mapOffsetX', 'mapOffsetY'], info: ['infoItems'],
  invitation: ['greeting', 'invitationStyle', 'invitationAlign'],
  parents: ['g', 'b'].flatMap(side => ['Parent0', 'Parent1', 'Late0', 'Late1', 'Relation'].map(key => side + key)),
  couple: ['questions', 'gIntro', 'bIntro', 'gPortrait', 'bPortrait'], letter: ['gLetter', 'bLetter', 'gLetterPhoto', 'bLetterPhoto'],
  gallery: ['gallery', 'galleryFit'], fullPhoto: ['fullPhoto', 'photoCaption'], secondPhoto: ['secondPhoto', 'secondCaption'], film: ['filmUrl'],
  ending: ['ending', 'endingPhoto'], childhood: ['gChildPhoto', 'bChildPhoto', 'gChildCaption', 'bChildCaption'],
  guestbook: ['dogPhoto'], interview: ['interview'], timeline: ['timeline'], together: ['togetherStart'], wreath: ['wreathMessage'],
  quiz: ['quiz', 'quizResults', 'quizBody', 'quizAlign', 'quizRevealRank', 'quizRankTop'],
  day: ['extraDays'],
};

const list = v => (Array.isArray(v) ? v : []);

export function guestView(data) {
  for (const group of new Set(list(data.hidden))) for (const key of GUEST_FIELDS[group] || []) delete data[key];
  if (data.music !== '내 음악') delete data.audio;
  if (data.sticker !== '내 스티커') delete data.cutout;
  if (data.guestbookStyle !== '강아지 카드') delete data.dogPhoto;
  const hasAdminPw = Boolean(typeof data.guestbookPassword === 'string' && data.guestbookPassword.trim());
  delete data.guestbookPassword;
  if (hasAdminPw) data.guestbookHasAdmin = true;
  else delete data.guestbookHasAdmin;
  delete data.sharePhoto;
  delete data.shareRendered;
  return data;
}

function guestbookOn(settings) {
  const hidden = list(settings.hidden), order = list(settings.order);
  if (order.includes('guestbook')) return !hidden.includes('guestbook');
  return truthy(settings.guestbook) && !hidden.includes('guests');
}

async function readJson(request, limit) {
  const text = await request.text();
  const size = new TextEncoder().encode(text).length;
  if (!(size > 0 && size <= limit)) throw new InputError('size');
  const body = JSON.parse(text);
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new InputError('shape');
  return body;
}

async function readOptionalJson(request, limit) {
  const text = await request.text();
  if (!text.trim()) return {};
  const size = new TextEncoder().encode(text).length;
  if (size > limit) throw new InputError('size');
  const body = JSON.parse(text);
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new InputError('shape');
  return body;
}

const pyStr = v => (v == null ? '' : String(v));
function pyInt(v) {
  if (v === undefined) return 0;
  if (typeof v === 'boolean') return Number(v);
  if (typeof v === 'number' && Number.isFinite(v)) return Math.trunc(v);
  if (typeof v === 'string' && /^\s*[+-]?\d+\s*$/.test(v)) return parseInt(v, 10);
  throw new InputError('int');
}

export async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method === 'HEAD' ? 'GET' : request.method;
  try {
    if (path === '/api/assist') return assist(request);
    if (path === '/api/slugs/check') {
      if (method !== 'GET') return json(405, { error: '지원하지 않는 작업입니다.' });
      return await checkSlug(url, await database(env));
    }
    if (path === '/api/admin/check') {
      if (method !== 'GET') return json(405, { error: '지원하지 않는 작업입니다.' });
      return await checkAdminName(url, await database(env));
    }
    if (path === '/api/admin/login') return await adminLogin(request, await database(env));
    const credMatch = path.match(/^\/api\/cards\/([A-Za-z0-9_-]{2,40})\/credentials$/);
    if (credMatch) {
      const db = await database(env);
      const row = await resolveCard(db, credMatch[1]);
      if (!row) return json(404, { error: '청첩장을 찾을 수 없어요.' });
      const owner = sameSecret(request.headers.get('Authorization') || '', 'Bearer ' + row.owner);
      return await cardCredentials(request, method, db, row, owner);
    }
    if (path === '/api/upload') {
      if (method !== 'POST') return json(405, { error: '지원하지 않는 작업입니다.' });
      return await upload(request, await database(env));
    }
    const media = path.match(/^\/api\/media\/([A-Za-z0-9_-]{16,64})$/);
    if (media) {
      if (method !== 'GET') return json(405, { error: '지원하지 않는 작업입니다.' });
      return await serveMedia(request, await database(env), media[1]);
    }
    const quizMatch = path.match(/^\/api\/cards\/([A-Za-z0-9_-]{2,40})\/quiz$/);
    if (quizMatch) return await quizPlays(request, method, await database(env), quizMatch[1]);
    const match = path.match(/^\/api\/cards(?:\/([A-Za-z0-9_-]{2,40})(?:\/(responses)(?:\/(\d+))?)?)?$/);
    if (!match) return json(404, { error: '주소를 확인해 주세요.' });
    return await cards(request, method, await database(env), match[1], match[2], match[3]);
  } catch (err) {
    if (err instanceof InputError || err instanceof SyntaxError || err instanceof TypeError) return json(400, { error: GENERIC });
    console.error(err);
    return json(503, { error: '저장소를 사용할 수 없어요. 잠시 뒤 다시 시도해 주세요.' });
  }
}

const LOGIN_FAIL = '이름 또는 비밀번호가 올바르지 않아요.';
const LOGIN_LOCK = '로그인 시도가 너무 많아요. 잠시 뒤 다시 시도해 주세요.';
const DUMMY_SALT = new Uint8Array(16);

async function checkAdminName(url, db) {
  const check = validateLogin(url.searchParams.get('name') || '');
  if (!check.valid) return json(200, { available: false, valid: false, name: check.login, error: check.error });
  const existing = await db.prepare('SELECT card_id FROM card_credentials WHERE login=?').bind(check.login).first();
  let currentId = '';
  const cardRef = url.searchParams.get('card') || '';
  if (cardRef) {
    const found = await resolveCard(db, cardRef);
    currentId = found ? found.id : '';
  }
  const available = !existing || (Boolean(currentId) && existing.card_id === currentId);
  return json(200, {
    available,
    valid: true,
    name: check.login,
    error: available ? '' : '이미 사용 중인 관리자 이름이에요.',
  });
}

async function cardCredentials(request, method, db, row, owner) {
  if (!owner) return json(403, { error: '이 기기에 편집 권한이 없어요.' });
  const existing = await db.prepare('SELECT login FROM card_credentials WHERE card_id=?').bind(row.id).first();
  if (method === 'GET') return json(200, { set: Boolean(existing), name: existing ? existing.login : '' });
  if (method !== 'PUT' && method !== 'POST') return json(405, { error: '지원하지 않는 작업입니다.' });
  const body = await readJson(request, 4096);
  const pw = validatePassword(body.password);
  if (!pw.valid) return json(400, { error: pw.error });
  if (body.confirm !== undefined && body.confirm !== body.password) return json(400, { error: '비밀번호가 서로 달라요.' });
  const salt = randomSalt();
  const hash = await hashPassword(body.password, salt);
  const saltB64 = toBase64(salt);
  if (!existing) {
    const name = validateLogin(body.name);
    if (!name.valid) return json(400, { error: name.error });
    const taken = await db.prepare('SELECT card_id FROM card_credentials WHERE login=?').bind(name.login).first();
    if (taken) return json(409, { error: '이미 사용 중인 관리자 이름이에요.' });
    await db.prepare('INSERT INTO card_credentials(login,card_id,password_hash,salt,iterations,failed_attempts,locked_until) VALUES(?,?,?,?,?,0,0)')
      .bind(name.login, row.id, hash, saltB64, PBKDF2_ITERATIONS).run();
    return json(200, { ok: true, name: name.login });
  }
  let login = existing.login;
  if (body.name !== undefined && String(body.name).trim()) {
    const name = validateLogin(body.name);
    if (!name.valid) return json(400, { error: name.error });
    if (name.login !== existing.login) {
      const taken = await db.prepare('SELECT card_id FROM card_credentials WHERE login=?').bind(name.login).first();
      if (taken && taken.card_id !== row.id) return json(409, { error: '이미 사용 중인 관리자 이름이에요.' });
      login = name.login;
    }
  }
  await db.prepare('UPDATE card_credentials SET login=?, password_hash=?, salt=?, iterations=?, failed_attempts=0, locked_until=0 WHERE card_id=?')
    .bind(login, hash, saltB64, PBKDF2_ITERATIONS, row.id).run();
  return json(200, { ok: true, name: login });
}

async function adminLogin(request, db) {
  if (request.method !== 'POST') return json(405, { error: '지원하지 않는 작업입니다.' });
  const body = await readJson(request, 4096);
  const name = validateLogin(body.name);
  const password = String(body.password ?? '');
  const now = Date.now();
  const row = name.valid ? await db.prepare('SELECT * FROM card_credentials WHERE login=?').bind(name.login).first() : null;
  if (row && Number(row.locked_until) > now) {
    await hashPassword(password || 'x', DUMMY_SALT);
    return json(429, { error: LOGIN_LOCK });
  }
  let salt = DUMMY_SALT, iterations = PBKDF2_ITERATIONS, expected = '';
  if (row) {
    try { salt = fromBase64(row.salt); iterations = Number(row.iterations) || PBKDF2_ITERATIONS; expected = row.password_hash; }
    catch { salt = DUMMY_SALT; expected = ''; }
  }
  const hash = await hashPassword(password || 'x', salt, iterations);
  const ok = Boolean(row && expected && sameSecret(hash, expected) && password.length >= 6);
  if (!ok) {
    if (row) {
      const fails = (Number(row.failed_attempts) || 0) + 1;
      const locked = fails >= LOGIN_MAX_FAILS ? now + LOGIN_LOCK_MS : 0;
      await db.prepare('UPDATE card_credentials SET failed_attempts=?, locked_until=? WHERE login=?').bind(locked ? LOGIN_MAX_FAILS : fails, locked, row.login).run();
      if (locked) return json(429, { error: LOGIN_LOCK });
    }
    return json(401, { error: LOGIN_FAIL });
  }
  await db.prepare('UPDATE card_credentials SET failed_attempts=0, locked_until=0 WHERE login=?').bind(row.login).run();
  const card = await db.prepare('SELECT * FROM cards WHERE id=?').bind(row.card_id).first();
  if (!card) return json(401, { error: LOGIN_FAIL });
  const slugRow = await db.prepare('SELECT slug FROM card_slugs WHERE card_id=?').bind(card.id).first();
  return json(200, {
    id: card.id,
    owner: card.owner,
    version: card.version,
    slug: slugRow ? slugRow.slug : '',
    name: row.login,
    data: JSON.parse(card.content),
  });
}

async function checkSlug(url, db) {
  const raw = url.searchParams.get('slug') || '';
  const cardRef = url.searchParams.get('card') || '';
  const check = validateSlug(raw);
  if (!check.slug) return json(200, { available: true, valid: true, slug: '', error: '' });
  if (!check.valid) return json(200, { available: false, valid: false, slug: check.slug, error: check.error });
  const existing = await db.prepare('SELECT card_id FROM card_slugs WHERE slug=?').bind(check.slug).first();
  let currentId = '';
  if (cardRef) {
    const found = await resolveCard(db, cardRef);
    currentId = found ? found.id : cardRef;
  }
  const available = !existing || (Boolean(currentId) && existing.card_id === currentId);
  return json(200, {
    available,
    valid: true,
    slug: check.slug,
    error: available ? '' : '이미 사용 중인 URL 경로예요. 다른 이름을 입력해 주세요.',
  });
}

async function assist(request) {
  if (request.method !== 'POST') return json(404, { error: '주소를 확인해 주세요.' });
  let text;
  try { text = (await readJson(request, 6144)).text; } catch { return json(400, { error: '900자 이내로 입력해 주세요.' }); }
  if (typeof text !== 'string' || !(text.trim().length >= 1 && text.trim().length <= 900)) return json(400, { error: '900자 이내로 입력해 주세요.' });
  // The original app talked to a model on the owner's own computer; there is none on Cloudflare.
  return json(503, { error: '문장 생성 모델에 연결할 수 없어요. 이름·날짜·색은 간단한 명령으로 입력할 수 있어요.' });
}

async function cards(request, method, db, card, responses, replyId) {
  const row = card ? await resolveCard(db, card) : null;
  if (card && !row) return json(404, { error: '청첩장을 찾을 수 없어요.' });
  const owner = Boolean(row && sameSecret(request.headers.get('Authorization') || '', 'Bearer ' + row.owner));
  if (responses) return guests(request, method, db, row, owner, replyId);
  if (card && method === 'GET') {
    // Owner fetch: full editable JSON, never the owner secret.
    if (request.headers.get('Authorization')) {
      if (!owner) return json(403, { error: '이 기기에 편집 권한이 없어요.' });
      const slugRow = await db.prepare('SELECT slug FROM card_slugs WHERE card_id=?').bind(row.id).first();
      return json(200, { data: JSON.parse(row.content), version: row.version, id: row.id, slug: slugRow ? slugRow.slug : '' });
    }
    return json(200, { data: guestView(JSON.parse(row.content)), version: row.version });
  }
  if ((!card && method === 'POST') || (card && method === 'PUT')) {
    if (card && !owner) return json(403, { error: '이 기기에 편집 권한이 없어요.' });
    const payload = await readJson(request, MAX_DOCUMENT + 4096);
    const data = payload.data;
    if (!data || typeof data !== 'object' || Array.isArray(data) || !['groom', 'bride', 'date'].every(k => typeof data[k] === 'string')) throw new InputError('fields');
    const hasShareSlug = Object.prototype.hasOwnProperty.call(data, 'shareSlug') && data.shareSlug !== undefined;
    let slug = '';
    if (hasShareSlug) {
      const check = validateSlug(data.shareSlug);
      if (!check.valid) return json(400, { error: check.error });
      slug = check.slug;
      data.shareSlug = slug;
    }
    const targetId = row ? row.id : token(15);
    if (hasShareSlug && slug) {
      const taken = await db.prepare('SELECT card_id FROM card_slugs WHERE slug=?').bind(slug).first();
      if (taken && taken.card_id !== targetId) {
        return json(409, { error: '이미 사용 중인 URL 경로예요. 다른 이름을 입력해 주세요.' });
      }
    }
    if (card && !hasShareSlug) {
      const existing = await db.prepare('SELECT slug FROM card_slugs WHERE card_id=?').bind(row.id).first();
      slug = existing ? existing.slug : '';
      if (slug) data.shareSlug = slug;
    }
    const content = JSON.stringify(data);
    if (new TextEncoder().encode(content).length > MAX_DOCUMENT)
      return json(413, { error: '청첩장 용량이 너무 커요. 사진을 다시 올린 뒤 저장해 주세요.' });
    if (card) {
      const version = payload.version ?? null;
      const res = await db.prepare('UPDATE cards SET content=?, version=version+1 WHERE id=? AND version=?').bind(content, row.id, version).run();
      if (!res.meta.changes) return json(409, { error: '다른 창에서 수정했어요. 새로고침 후 다시 시도해 주세요.' });
      if (hasShareSlug) {
        await db.prepare('DELETE FROM card_slugs WHERE card_id=?').bind(row.id).run();
        if (slug) await db.prepare('INSERT INTO card_slugs(slug,card_id) VALUES(?,?)').bind(slug, row.id).run();
      }
      return json(200, { id: row.id, version: row.version + 1, slug });
    }
    const secret = token(32);
    await db.prepare('INSERT INTO cards VALUES(?,?,1,?)').bind(targetId, secret, content).run();
    if (slug) await db.prepare('INSERT INTO card_slugs(slug,card_id) VALUES(?,?)').bind(slug, targetId).run();
    return json(200, { id: targetId, owner: secret, version: 1, slug });
  }
  return json(405, { error: '지원하지 않는 작업입니다.' });
}

async function guests(request, method, db, row, owner, replyIdParam) {
  const card = row.id, settings = JSON.parse(row.content);
  if (method === 'GET') {
    const condition = owner ? '' : "AND kind='book'";
    const isPrivate = truthy(settings.guestbookPrivate);
    // 강아지 카드 + 신랑·신부만 보기: 하객에게는 강아지(이름·포즈·날짜)만 보여 주고 편지 본문은 보내지 않음
    const dogPrivate = isPrivate && settings.guestbookStyle === '강아지 카드';
    if (!owner && (!guestbookOn(settings) || (isPrivate && !dogPrivate))) return json(200, { items: [] });
    const { results } = await db.prepare('SELECT id,kind,name,message,guests,created FROM replies WHERE card=? ' + condition + ' ORDER BY id DESC LIMIT 500').bind(card).all();
    if (!owner && dogPrivate) for (const it of results) if (it.kind === 'book') { it.message = ''; it.locked = true; }
    return json(200, { items: results });
  }
  if (method === 'DELETE') {
    const body = await readOptionalJson(request, 4096);
    const idRaw = replyIdParam !== undefined ? replyIdParam : body.id;
    const replyId = pyInt(idRaw);
    if (!(replyId > 0)) throw new InputError('replyId');
    if (owner) {
      const res = await db.prepare('DELETE FROM replies WHERE id=? AND card=?').bind(replyId, card).run();
      if (!res.meta.changes) return json(404, { error: '삭제할 글을 찾을 수 없어요.' });
      return json(200, { ok: true, id: replyId });
    }
    const savedPw = typeof settings.guestbookPassword === 'string' ? settings.guestbookPassword.trim() : '';
    const providedPw = typeof body.password === 'string' ? body.password.trim() : String(request.headers.get('X-Guestbook-Password') || '').trim();
    if (!savedPw || !providedPw || !sameSecret(providedPw, savedPw)) {
      return json(403, { error: '관리자 비밀번호가 올바르지 않아요.' });
    }
    const res = await db.prepare("DELETE FROM replies WHERE id=? AND card=? AND kind='book'").bind(replyId, card).run();
    if (!res.meta.changes) return json(404, { error: '삭제할 방명록 글을 찾을 수 없어요.' });
    return json(200, { ok: true, id: replyId });
  }
  if (method !== 'POST') return json(405, { error: '지원하지 않는 작업입니다.' });
  const body = await readJson(request, 2 * 1024 * 1024);
  const kind = body.kind, hidden = list(settings.hidden);
  const enabled = kind === 'snap' ? list(settings.order).includes('snaps') && !hidden.includes('snaps')
    : kind === 'book' ? guestbookOn(settings)
    : kind === 'rsvp' && truthy(settings.rsvp) && !hidden.includes('guests');
  if (!enabled) return json(400, { error: '접수가 마감되었어요.' });
  if (kind === 'rsvp' && isRsvpDeadlinePassed(settings.rsvpDeadline)) {
    return json(400, { error: '참석 응답 기간이 마감되었어요.' });
  }
  const name = pyStr(body.name).trim(), message = pyStr(body.message).trim();
  const count = pyInt(body.guests);
  const maxMessage = kind === 'rsvp' ? 1000 : 300;
  if (kind === 'snap') {
    if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(message) || message.length > 900_000) throw new InputError('snap');
  } else if (!(message.length > 0 && message.length <= maxMessage)) throw new InputError('message');
  if (!(name.length > 0 && name.length <= 40) || !(count >= 0 && count <= 20)) throw new InputError('name');
  await db.prepare('INSERT INTO replies(card,kind,name,message,guests,created) VALUES(?,?,?,?,?,?)')
    .bind(card, kind, name, message, count, Math.floor(Date.now() / 1000)).run();
  return json(201, { ok: true });
}

// Accepts JSON {data:"data:<mime>;base64,..."} / {mime, data} or multipart/form-data with a "file" field.
async function upload(request, db) {
  const type = request.headers.get('Content-Type') || '';
  let mime, bytes;
  if (type.includes('multipart/form-data')) {
    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') throw new InputError('file');
    mime = file.type; bytes = new Uint8Array(await file.arrayBuffer());
  } else {
    const body = await readJson(request, 14 * 1024 * 1024);
    const m = typeof body.data === 'string' && body.data.match(/^data:([a-z0-9.+-]+\/[a-z0-9.+-]+);base64,(.*)$/i);
    if (m) { mime = m[1]; bytes = fromBase64(m[2]); }
    else if (typeof body.data === 'string' && typeof body.mime === 'string') { mime = body.mime; bytes = fromBase64(body.data); }
    else throw new InputError('upload');
  }
  mime = String(mime || '').toLowerCase();
  const image = IMAGE_TYPES.test(mime), audio = AUDIO_TYPES.test(mime);
  if (!image && !audio) return json(415, { error: '사진(JPG·PNG·WEBP·GIF) 또는 음악 파일만 올릴 수 있어요.' });
  if (!bytes.length || bytes.length > (image ? MAX_IMAGE : MAX_AUDIO))
    return json(413, { error: image ? '사진이 너무 커요. 600KB 미만으로 줄여 주세요.' : '10MB 이하의 음악 파일을 선택해 주세요.' });
  // Content-addressed id: uploading the same file twice reuses one row.
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const id = toBase64(digest).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 32);
  const url = '/api/media/' + id;
  const exists = await db.prepare('SELECT 1 FROM media WHERE id=?').bind(id).first();
  if (!exists) {
    const data = toBase64(bytes), now = new Date().toISOString();
    if (data.length <= PART) {
      await db.prepare('INSERT OR IGNORE INTO media(id,mime,data,size,created_at) VALUES(?,?,?,?,?)').bind(id, mime, data, bytes.length, now).run();
    } else {
      const stmts = [db.prepare('DELETE FROM media_parts WHERE media_id=?').bind(id)];
      for (let i = 0, n = 0; i < data.length; i += PART, n++)
        stmts.push(db.prepare('INSERT INTO media_parts(media_id,idx,data) VALUES(?,?,?)').bind(id, n, data.slice(i, i + PART)));
      stmts.push(db.prepare('INSERT OR IGNORE INTO media(id,mime,data,size,created_at) VALUES(?,?,?,?,?)').bind(id, mime, '', bytes.length, now));
      await db.batch(stmts);
    }
  }
  return json(200, { url, id, mime, size: bytes.length });
}

async function serveMedia(request, db, id) {
  const media = await readMedia(db, id);
  if (!media) return json(404, { error: '파일을 찾을 수 없어요.' });
  const { bytes, mime } = media, total = bytes.length;
  const headers = { 'Content-Type': mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'Accept-Ranges': 'bytes', ...SECURITY_HEADERS };
  // Range support so iOS Safari can play uploaded music.
  const range = (request.headers.get('Range') || '').match(/^bytes=(\d*)-(\d*)$/);
  if (range && (range[1] || range[2])) {
    let start = range[1] ? +range[1] : Math.max(0, total - +range[2]);
    let end = range[1] && range[2] ? Math.min(+range[2], total - 1) : total - 1;
    if (start >= total || start > end) return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${total}` } });
    return new Response(bytes.slice(start, end + 1), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${total}`, 'Content-Length': String(end - start + 1) } });
  }
  return new Response(bytes, { status: 200, headers: { ...headers, 'Content-Length': String(total) } });
}

async function quizPlays(request, method, db, cardRef) {
  const row = await resolveCard(db, cardRef);
  if (!row) return json(404, { error: '청첩장을 찾을 수 없어요.' });
  const settings = JSON.parse(row.content);
  if (list(settings.hidden).includes('quiz')) return json(404, { error: '퀴즈쇼가 없어요.' });
  const load = async () => {
    const { results } = await db.prepare('SELECT id, name, score, elapsed, detail, created FROM quiz_plays WHERE card=? ORDER BY id').bind(row.id).all();
    return (results || []).map(r => ({ id: r.id, name: r.name, score: r.score, elapsed: r.elapsed, created: r.created, details: JSON.parse(r.detail || '[]') }));
  };
  if (method === 'GET' || method === 'HEAD') {
    const rank = applyQuizWinRules(settings.quiz, await load()).map(p => ({ name: p.name, score: p.score, elapsed: p.elapsed }));
    return json(200, { rank });
  }
  if (method !== 'POST') return json(405, { error: '지원하지 않는 작업입니다.' });
  const body = await readJson(request, 20000);
  const name = String(body.name || '하객').trim().slice(0, 40) || '하객';
  const elapsed = Math.max(0, Math.min(60 * 60 * 1000, Number(body.elapsed) || 0));
  const selections = Array.isArray(body.details) ? body.details.map(d => d && typeof d === 'object' ? d.selected : d) : [];
  const graded = gradeQuiz(settings.quiz, selections, settings.quizResults);
  await db.prepare('INSERT INTO quiz_plays(card,name,score,elapsed,detail,created) VALUES(?,?,?,?,?,?)')
    .bind(row.id, name, graded.score, elapsed, JSON.stringify(graded.details), Date.now()).run();
  return json(201, { ok: true, score: graded.score });
}
