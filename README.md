# wedding-invito

모바일 청첩장 편집기 & 공유 웹앱. Cloudflare Pages(정적 파일 + Pages Functions)와 D1(무료 SQLite)로 동작합니다.

- `/` : 청첩장 편집기 (작성 중인 초안은 이 기기 브라우저에 저장)
- `/?card=<id>` : 하객에게 보내는 공유 청첩장 (카카오톡 등 링크 미리보기 포함)
- 저장하면 하객용 링크가 생기고, 같은 기기에서 수정 후 다시 저장하면 **같은 링크**에 반영됩니다.

## Cloudflare에 올리기 (3단계)

1. **D1 데이터베이스 만들기**
   Cloudflare 대시보드 → Storage & Databases → D1 → Create → 이름 `wedding-invito-db`.
   만들어진 **Database ID**를 복사해 이 저장소 `wrangler.toml`의 `database_id` 값에 넣고 커밋합니다.
   (테이블은 앱이 첫 요청 때 자동으로 만들어서 SQL을 따로 실행할 필요가 없습니다. 참고용 스키마: `schema.sql`)
2. **Pages 프로젝트 연결**
   Workers & Pages → Create → Pages → Connect to Git → `wedding-invito` 저장소 선택.
   - Production branch: `main`
   - Framework preset: `None`
   - Build command: **(비워 두기)**
   - Build output directory: **`public`**
3. **D1 바인딩 확인 후 배포**
   `wrangler.toml`에 있는 바인딩(변수 이름 **`DB`** → `wedding-invito-db`)이 그대로 적용됩니다.
   배포가 끝나면 `https://wedding-invito.pages.dev` 에서 열립니다.

> `wrangler.toml`이 있으면 Pages 설정의 기준이 이 파일이 됩니다. 대시보드에서만 바인딩을 관리하고 싶다면
> `wrangler.toml`을 지우고 Settings → Bindings → D1 database에서 변수 이름 `DB`, 데이터베이스 `wedding-invito-db`를 추가하면 됩니다.

## 사진·음악 저장 방식

- 편집기에서 고른 사진은 긴 변 1400px, 장당 약 150~250KB(최대 600KB 미만) JPEG로 자동 압축됩니다.
- 저장(링크 만들기) 때 사진은 `/api/upload`로 올라가 D1 `media` 테이블에 한 장당 한 행으로 들어가고,
  청첩장에는 `/api/media/<id>` 주소만 저장됩니다. 같은 사진은 한 번만 저장됩니다.
- 직접 올린 배경음악(10MB까지)은 D1 행 크기 제한에 맞춰 `media_parts`에 나눠 저장됩니다.

## API

| 경로 | 설명 |
| --- | --- |
| `POST /api/cards` | 청첩장 만들기 → `{id, owner, version}` (`owner`는 수정용 키) |
| `GET /api/cards/:id` | 하객용 청첩장 데이터 (숨긴 칸 제외) |
| `PUT /api/cards/:id` | 수정 (`Authorization: Bearer <owner>`, 버전 충돌 시 409) |
| `GET/POST /api/cards/:id/responses` | 방명록·참석 응답·사진. 강아지 카드 + 신랑·신부만 보기면 하객에게는 편지 본문 없이 `locked: true`만 전달 |
| `POST /api/upload` | JSON `{data: "data:image/jpeg;base64,..."}` 또는 multipart `file` → `{url}` |
| `GET /api/media/:id` | 업로드한 사진·음악 |
| `GET /cover/:id.jpg` | 링크 미리보기 이미지 |

## 로컬 실행

```bash
npx wrangler pages dev
# http://localhost:8788
```

글꼴 라이선스는 `FONTS.md`를 보세요.
