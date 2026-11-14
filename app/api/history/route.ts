import { CARD_KEYS, listHistory, setLiked, type CardKey } from "@/lib/store";

// 최근 다듬기 기록 목록
export async function GET() {
  try {
    return Response.json(await listHistory(20));
  } catch (err) {
    console.error("기록 불러오기 실패", err instanceof Error ? err.message : err);
    return Response.json({ error: "기록을 불러오지 못했습니다." }, { status: 500 });
  }
}

// 결과 카드 하나에 좋아요(♥) 표시 / 해제 — { id, key, liked }
// (id를 주소가 아니라 본문에 넣는 이유: netlify dev가 /api/history/1 을 /api/history/1.html 로 바꿔 버린다)
export async function PATCH(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { id?: number; key?: string; liked?: boolean };
  const id = Number(body.id);
  if (!Number.isInteger(id) || !CARD_KEYS.includes(body.key as CardKey) || typeof body.liked !== "boolean") {
    return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }
  try {
    const item = await setLiked(id, body.key as CardKey, body.liked);
    if (!item) return Response.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
    return Response.json(item);
  } catch (err) {
    console.error("좋아요 저장 실패", err instanceof Error ? err.message : err);
    return Response.json({ error: "좋아요를 저장하지 못했습니다." }, { status: 500 });
  }
}
