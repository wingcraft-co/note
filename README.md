# note (`note.wingcraft.co`)

화제가 되는 이벤트·이슈를 **카드뉴스 형식**으로 빠르게 정리해 공유하는 정적 사이트입니다.
노트 하나가 경로 하나입니다: `note.wingcraft.co/<slug>/` (예: `/muse/`).
노트마다 끝에 우리 서비스(밀위키·트립위키·LocalsEat) 카드가 붙고, 링크에 `utm_source=note`가 달려 GA4에서 유입을 볼 수 있습니다.

## 한눈에

| 항목 | 값 |
|---|---|
| 스택 | Vite 8 (바닐라 JS) + 빌드 때 노트별 정적 HTML 생성 + 의존성 없는 Node 22 서버 |
| 서버 포트 | **`127.0.0.1:9007`** → 컨테이너 `8000` |
| 헬스체크 | `GET /api/health` → `200` |
| 서버 폴더 / 컨테이너 | `/srv/users/hyojin/note` / `hyojin-note` |
| 이미지 | `ghcr.io/wingcraft-co/note:sha-<커밋>` |
| 배포 | localseat와 같음: PR → CI → main 머지 → GHCR → home-deployer가 5분 안에 교체 |

## 새 노트 쓰기 (5분)

1. `content/notes/<slug>.mjs`를 만듭니다. `muse.mjs`를 복사해서 고치면 됩니다.
2. `content/notes/index.mjs` 목록에 추가합니다.
3. `npm run dev` → `http://localhost:5173/<slug>/`에서 확인 → PR.

카드 종류(`cards[].type`):

| type | 용도 | 필드 |
|---|---|---|
| `cover` | 표지 | `kicker`, `title`(줄바꿈 `\n`), `lead` |
| `code` | 복사 버튼이 있는 코드 | `title`, `code`(비우면 "준비 중"), `note`, `disclosure` |
| `steps` | 번호 단계 | `kicker`, `title`, `steps[{title, body}]`, `links[{label, href, event}]`, `foot` |
| `list` | 점 목록 | `kicker`, `title`, `items[]`, `links`, `foot` |
| `faq` | 질문·답(검색 FAQ 구조화 데이터도 생성) | `title`, `items[{q, a}]` |
| `image` | 스크린샷 | `kicker`, `title`, `src`(`/notes/<slug>/파일.png`, `public/` 아래에 둠), `alt`, `caption`, `width`·`height`(선택), `foot` |
| `promo` | 우리 서비스 카드를 이 위치에 | `id`(`content/promos.mjs`의 키) |

`promo`로 쓰지 않은 서비스는 노트 끝에 자동으로 붙습니다. 서비스 문구는 `content/promos.mjs` 한 곳에서 바꿉니다.
스크린샷은 이름·이메일·전화번호 같은 개인정보를 가린 뒤 넣고, 파일이 없으면 빌드가 실패합니다.
공유 미리보기 이미지는 `public/og/<slug>.png`(1200×630)를 두면 자동으로 `og:image`에 들어갑니다.

## 분석 (GA4 · Clarity)

GitHub 저장소 Settings → Secrets and variables → Actions → **Variables**에 넣습니다(비밀 아님, 다음 main 머지 때 반영).
`PUBLIC_BASE_URL`, `GA4_MEASUREMENT_ID`, `CLARITY_PROJECT_ID`, `NAVER_SITE_VERIFICATION`. 비어 있으면 태그를 넣지 않습니다.

보내는 이벤트(GA4 이벤트 = Clarity 커스텀 이벤트):

| 이벤트 | 언제 | 파라미터 |
|---|---|---|
| `invite_code_copy` | 코드 복사 버튼 | `note`, `ok` |
| `promo_click` | 우리 서비스 카드 클릭 | `note`, `label`(서비스 id) |
| `outbound_click` | 외부 링크(예: muse.ai) | `note`, `label` |
| `share` | 공유 버튼 | `note`, `method` |
| `card_view` | 카드가 화면에 60% 이상 보임(카드별 1회) | `note`, `card_index`, `card_type` |

## 캐시 (많은 사람이 빠르게 보도록)

- 서버는 시작할 때 `dist` 전체를 메모리에 올리고 brotli·gzip 압축본과 ETag를 미리 만들어 둡니다. 요청마다 디스크를 읽지 않습니다.
- `/assets/*`(해시 파일명): `max-age=1년, immutable`.
- HTML·sitemap: 브라우저 1분, **Cloudflare 엣지 10분**(`s-maxage=600`), 이후 하루 동안은 낡은 사본을 바로 주고 뒤에서 갱신(`stale-while-revalidate`, 서버가 죽어도 `stale-if-error`로 하루 버팀).
- **Cloudflare는 HTML을 기본으로 캐시하지 않습니다.** 대시보드에서 한 번 켜 주세요:
  Caching → Cache Rules → Create rule → 조건 `Hostname equals note.wingcraft.co` → **Eligible for cache**, Edge TTL은 **Use cache-control header if present**.
  (확인: `curl -sI https://note.wingcraft.co/muse/ | grep -i cf-cache-status` 가 두 번째 요청부터 `HIT`)
- 급히 고친 내용을 바로 내보내야 하면 배포 후 Cloudflare → Caching → Purge Cache → Custom Purge로 해당 URL을 지웁니다. 안 지워도 최대 10분 뒤 반영됩니다.

## 로컬

```bash
npm install
npm run dev          # 개발 서버
npm test             # 렌더·서버 테스트
npm run build && npm start   # 운영과 같은 서버로 http://localhost:8000
docker compose up --build    # 운영과 같은 제약(읽기 전용, UID 1000)으로 127.0.0.1:9007
```

## 서버 운영 (서버 관리자용)

- home-deployer 등록 줄(`/etc/home-deployer/hyojin.conf`, 탭 구분):
  ```text
  note	wingcraft-co/note	/srv/users/hyojin/note	hyojin-note	none	-
  ```
- Cloudflare Tunnel(`home-server`) → Public Hostname `note.wingcraft.co` → `HTTP` → `127.0.0.1:9007`.
- 런타임 비밀 값은 없습니다. 저장소·이미지가 공개여도 됩니다.
