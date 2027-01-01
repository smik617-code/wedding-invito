# wedding-invito

모바일 청첩장 편집기 & 공유 웹앱. Cloudflare Workers(정적 파일 `public/` + Worker `src/`)와 D1(무료 SQLite)로 동작합니다.

- `/` : 청첩장 편집기 (작성 중인 초안은 이 기기 브라우저에 저장)
- `/?card=<id>` : 하객에게 보내는 공유 청첩장 (카카오톡 등 링크 미리보기 포함)
- 저장하면 하객용 링크가 생기고, 같은 기기에서 수정 후 다시 저장하면 **같은 링크**에 반영됩니다.
- 처음 저장할 때 **관리자 이름**과 **비밀번호**를 정합니다. 다른 기기에서는 **내 청첩장 → 다른 기기에서 불러오기 (로그인)**으로 이어서 수정할 수 있습니다.
- 예전에 저장한 청첩장은 편집 권한이 있는 기기에서 **관리자 이름·비밀번호 설정**으로 나중에 만들 수 있습니다.
- 프로덕션 D1(`wedding-invito-db`)에는 배포 전에 아래 마이그레이션을 한 번 실행하세요. Worker도 첫 요청 때 같은 테이블을 만듭니다.

```bash
npx wrangler d1 execute wedding-invito-db --remote --file=./migrations/001_card_credentials.sql
```

## 구조

- `public/` : 화면(HTML·JS·CSS·글꼴·이미지). Workers Static Assets로 그대로 서비스됩니다.
- `src/worker.js` : `/`, `/api/*`, `/cover/*`만 처리하고 나머지는 정적 파일로 넘깁니다 (`wrangler.toml`의 `run_worker_first`).
- `src/api.js`, `src/cover.js`, `src/page.js`, `src/db.js` : API, 미리보기 이미지, 공유 링크 OG 태그, D1 도우미.
- D1 테이블은 첫 요청 때 자동으로 만들어집니다 (참고용 스키마: `schema.sql`).

## 배포

`wrangler.toml`에 Worker 이름(`wedding-invito`), 정적 파일 폴더, D1 바인딩(`DB` → `wedding-invito-db`)이 들어 있습니다.

```bash
npx wrangler deploy
# https://wedding-invito.<계정 workers.dev 서브도메인>.workers.dev
```

## 사진·음악 저장 방식

- 편집기에서 고른 사진은 긴 변 1400px, 장당 약 150~250KB(최대 600KB 미만) JPEG로 자동 압축됩니다.
- 저장(링크 만들기) 때 사진은 `/api/upload`로 올라가 D1 `media` 테이블에 한 장당 한 행으로 들어가고,
  청첩장에는 `/api/media/<id>` 주소만 저장됩니다. 같은 사진은 한 번만 저장됩니다.
- 직접 올린 배경음악(10MB까지)은 D1 행 크기 제한에 맞춰 `media_parts`에 나눠 저장됩니다.

## API

| 경로 | 설명 |
| --- | --- |
| `POST /api/cards` | 청첩장 만들기 → `{id, owner, version}` (`owner`는 수정용 키) |
| `GET /api/cards/:id` | 하객용 청첩장 데이터 (숨긴 칸 제외). `Authorization: Bearer <owner>`이면 편집용 전체 데이터 (`id`, `slug`, `version` 포함, `owner`는 넣지 않음) |
| `PUT /api/cards/:id` | 수정 (`Authorization: Bearer <owner>`, 버전 충돌 시 409) |
| `GET /api/admin/check?name=` | 관리자 이름 사용 가능 여부 |
| `POST /api/admin/login` | `{name, password}` → `{id, owner, version, slug, data}` |
| `GET/PUT /api/cards/:id/credentials` | 관리자 이름·비밀번호 설정/변경 (`Authorization: Bearer <owner>`). 비밀번호 해시는 돌려주지 않음 |
| `GET/POST /api/cards/:id/responses` | 방명록·참석 응답·사진. 강아지 카드 + 신랑·신부만 보기면 하객에게는 편지 본문 없이 `locked: true`만 전달 |
| `POST /api/upload` | JSON `{data: "data:image/jpeg;base64,..."}` 또는 multipart `file` → `{url}` |
| `GET /api/media/:id` | 업로드한 사진·음악 |
| `GET /cover/:id.jpg` | 링크 미리보기 이미지 |

## 로컬 실행

```bash
npx wrangler dev
# http://localhost:8787
```

글꼴 라이선스는 `FONTS.md`를 보세요.
