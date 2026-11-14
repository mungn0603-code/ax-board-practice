# my-intro — 한 줄 자기소개 다듬기

자기소개 한 줄을 넣으면 AI가 **면접용 · SNS용 · 발표용** 세 가지로 다듬어 준다.

## 주요 기능
- 자기소개 한 줄 입력 → '다듬기' 버튼
- 결과 카드 3장: 면접용 · SNS용 · 발표용
- 답한 모델 이름 표시 (OpenRouter `openrouter/free`가 고른 무료 모델)
- 무료 모델이 빈 답이나 형식이 틀린 답을 주면 서버가 자동으로 최대 3번 다시 묻는다
- 다듬기 기록 저장 · 최근 기록 20개 목록
- 결과 카드마다 ♥(좋아요) 표시, '♥ 표시한 것만' 필터
  - 배포 환경: Netlify DB(Postgres) `polishes` 테이블에 저장
  - 로컬 `npm run dev`: DB 주소가 없어서 서버 메모리에 임시 저장 (서버를 끄면 사라짐)

## 구조
| 구분 | 파일 | 역할 |
| --- | --- | --- |
| 화면 | `app/page.tsx` | 입력칸 · 버튼 · 결과 카드 |
| 서버 | `app/api/polish/route.ts` | OpenRouter 호출 (키는 `.env`) · 결과 저장 |
| 서버 | `app/api/history/route.ts` | 최근 기록 목록 (GET) · 카드 좋아요 표시/해제 (PATCH) |
| 저장소 | `lib/store.ts` | 기록 저장 · 조회 · 좋아요 (Netlify DB, 없으면 메모리) |
| DB | `netlify/database/migrations/` | 테이블 정의 — Netlify 배포 때 자동 적용 |

Next.js (App Router) + TypeScript.

## 필요한 키
| 이름 | 설명 |
| --- | --- |
| `OPENROUTER_API_KEY` | OpenRouter API 키 (`sk-or-v1-...`) — openrouter.ai/settings/keys |

`.env.sample`을 복사해 `.env`를 만들고 값을 넣는다. `.env`는 커밋하지 않는다.

배포(Netlify)에서는 Netlify 대시보드 → Project configuration → Environment variables 에 `OPENROUTER_API_KEY`를 넣는다.
(넣지 않으면 Netlify AI Gateway가 같은 이름으로 자기 키를 넣어서 OpenRouter가 401을 돌려준다.)
DB 주소(`NETLIFY_DB_URL`)는 Netlify가 자동으로 넣어 준다.

## 실행 방법
```bash
npm install
cp .env.sample .env   # OPENROUTER_API_KEY= 뒤에 키 붙여넣기
npm run dev           # 환경변수 PORT 사용 (없으면 3000)
```
브라우저에서 `http://localhost:$PORT` 를 연다.

## 배포 (Netlify)
- 주소: https://my-intro-rocket6.netlify.app (Netlify 팀 Rocket6)
- GitHub `main`에 푸시하면 Netlify가 자동으로 빌드 · 배포한다 (빌드 설정 · Next.js 플러그인은 `netlify.toml`)
- 수동 배포가 필요하면: `npx netlify-cli deploy --prod` (처음 한 번 `netlify login`, `netlify link`)
- DB 테이블은 `netlify/database/migrations/`의 SQL이 배포 때 자동으로 적용된다. 바꿀 때는 새 migration 파일을 추가한다.
- 로컬에서 `netlify dev`는 쓰지 않는다: AI Gateway 키가 `.env` 키를 덮어쓰고, PATCH 요청 주소를 바꿔 버린다.
