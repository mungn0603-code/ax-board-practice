// 다듬기 기록 저장소.
// 지금은 가짜(메모리) 저장소다. 서버를 다시 켜면 기록이 사라진다.
// 다음 단계에서 Netlify DB(Postgres)로 바꾼다.

export const CARD_KEYS = ["interview", "sns", "presentation"] as const;
export type CardKey = (typeof CARD_KEYS)[number];

export type HistoryItem = {
  id: number;
  intro: string;
  interview: string;
  sns: string;
  presentation: string;
  model: string;
  liked: CardKey[];
  createdAt: string;
};

export type NewHistory = Omit<HistoryItem, "id" | "liked" | "createdAt">;

const memory: HistoryItem[] = [];
let nextId = 1;

export async function saveHistory(item: NewHistory): Promise<HistoryItem> {
  const saved: HistoryItem = { ...item, id: nextId++, liked: [], createdAt: new Date().toISOString() };
  memory.unshift(saved);
  return saved;
}

export async function listHistory(limit = 20): Promise<HistoryItem[]> {
  return memory.slice(0, limit);
}

export async function setLiked(id: number, key: CardKey, liked: boolean): Promise<HistoryItem | null> {
  const item = memory.find((h) => h.id === id);
  if (!item) return null;
  item.liked = liked ? [...new Set([...item.liked, key])] : item.liked.filter((k) => k !== key);
  return item;
}
