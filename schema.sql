-- wedding-invito D1 스키마 (참고용: 앱이 첫 요청 때 자동으로 같은 테이블을 만듭니다)
CREATE TABLE IF NOT EXISTS cards (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  version INTEGER NOT NULL,
  content TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS replies (
  id INTEGER PRIMARY KEY,
  card TEXT NOT NULL,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  guests INTEGER NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS card_replies ON replies(card, kind, id);

-- 업로드한 사진·음악. 사진은 한 장당 한 행(600KB 미만).
CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  data TEXT NOT NULL,
  size INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

-- 큰 음악 파일만 D1 행 크기 제한(1MB 안쪽)에 맞춰 나눠 저장
CREATE TABLE IF NOT EXISTS media_parts (
  media_id TEXT NOT NULL,
  idx INTEGER NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (media_id, idx)
);

-- 커스텀 URL 경로(slug) 매핑 (기존 cards 테이블은 변경하지 않음)
CREATE TABLE IF NOT EXISTS card_slugs (
  slug TEXT PRIMARY KEY,
  card_id TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS quiz_plays (
  id INTEGER PRIMARY KEY,
  card TEXT NOT NULL,
  name TEXT NOT NULL,
  score INTEGER NOT NULL,
  elapsed INTEGER NOT NULL,
  detail TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS card_quiz ON quiz_plays(card, id);

-- 관리자 로그인. login은 소문자·앞뒤 공백 제거 후 저장하고, 비밀번호는 PBKDF2 해시만 보관합니다.
CREATE TABLE IF NOT EXISTS card_credentials (
  login TEXT PRIMARY KEY,
  card_id TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  iterations INTEGER NOT NULL,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0
);
