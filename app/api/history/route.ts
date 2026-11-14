import { listHistory } from "@/lib/store";

// 최근 다듬기 기록 목록
export async function GET() {
  try {
    return Response.json(await listHistory(20));
  } catch (err) {
    console.error("기록 불러오기 실패", err instanceof Error ? err.message : err);
    return Response.json({ error: "기록을 불러오지 못했습니다." }, { status: 500 });
  }
}
