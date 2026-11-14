import { CARD_KEYS, setLiked, type CardKey } from "@/lib/store";

// 결과 카드 하나에 좋아요(♥) 표시 / 해제
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const body = (await req.json().catch(() => ({}))) as { key?: string; liked?: boolean };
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
