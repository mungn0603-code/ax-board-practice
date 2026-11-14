# my-intro — 한 줄 자기소개 다듬기

자기소개 한 줄을 넣으면 AI가 **면접용 · SNS용 · 발표용** 세 가지로 다듬어 준다.

## 주요 기능
- 자기소개 한 줄 입력 → '다듬기' 버튼
- 결과 카드 3장: 면접용 · SNS용 · 발표용
- 답한 모델 이름 표시 (OpenRouter `openrouter/free`가 고른 무료 모델)
- 무료 모델이 빈 답이나 형식이 틀린 답을 주면 서버가 자동으로 최대 3번 다시 묻는다
- 다듬기 기록 저장 · 최근 기록 20개 목록
- 결과 카드마다 ♥(좋아요) 표시, '♥ 표시한 것만' 필터
  - 지금은 서버 메모리에 저장(서버를 다시 켜면 사라짐) → 다음 단계에서 Netlify DB(Postgres)로 바꿀 예정

## 구조
| 구분 | 파일 | 역할 |
| --- | --- | --- |
| 화면 | `app/page.tsx` | 입력칸 · 버튼 · 결과 카드 |
| 서버 | `app/api/polish/route.ts` | OpenRouter 호출 (키는 `.env`) · 결과 저장 |
| 서버 | `app/api/history/route.ts` | 최근 기록 목록 (GET) |
| 서버 | `app/api/history/[id]/route.ts` | 카드 좋아요 표시/해제 (PATCH) |
| 저장소 | `lib/store.ts` | 기록 저장 · 조회 · 좋아요 |

Next.js (App Router) + TypeScript.

## 필요한 키
| 이름 | 설명 |
| --- | --- |
| `OPENROUTER_API_KEY` | OpenRouter API 키 (`sk-or-v1-...`) — openrouter.ai/settings/keys |

`.env.sample`을 복사해 `.env`를 만들고 값을 넣는다. `.env`는 커밋하지 않는다.

## 실행 방법
```bash
npm install
cp .env.sample .env   # OPENROUTER_API_KEY= 뒤에 키 붙여넣기
npm run dev           # 환경변수 PORT 사용 (없으면 3000)
```
브라우저에서 `http://localhost:$PORT` 를 연다.
