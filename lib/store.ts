// 다듬기 기록 저장소 — Netlify DB(Postgres)의 polishes 테이블.
// 테이블은 netlify/database/migrations/ 에 있고, Netlify에 배포할 때 자동으로 적용된다.
// DB 주소(NETLIFY_DB_URL)는 Netlify가 넣어 준다. 주소가 없으면(로컬 npm run dev) 메모리에 저장한다.
import { getDatabase } from "@netlify/database";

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

type Row = Omit<HistoryItem, "id" | "createdAt"> & { id: string | number; created_at: string | Date };

const COLUMNS = "id, intro, interview, sns, presentation, model, liked, created_at";

function toItem(row: Row): HistoryItem {
  return {
    id: Number(row.id),
    intro: row.intro,
    interview: row.interview,
    sns: row.sns,
    presentation: row.presentation,
    model: row.model,
    liked: row.liked ?? [],
    createdAt: new Date(row.created_at).toISOString(),
  };
}

async function query(text: string, params: unknown[]): Promise<Row[]> {
  const { pool } = getDatabase();
  const res = await pool.query(text, params);
  return res.rows as Row[];
}

// 로컬에서 `npm run dev`로 실행하면 DB 주소가 없다 → 서버 메모리에 임시 저장 (서버를 끄면 사라짐).
const hasDb = () => !!process.env.NETLIFY_DB_URL;
const memory: HistoryItem[] = [];
let nextId = 1;

export async function saveHistory(item: NewHistory): Promise<HistoryItem> {
  if (!hasDb()) {
    const saved: HistoryItem = { ...item, id: nextId++, liked: [], createdAt: new Date().toISOString() };
    memory.unshift(saved);
    return saved;
  }
  const [row] = await query(
    `INSERT INTO polishes (intro, interview, sns, presentation, model)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${COLUMNS}`,
    [item.intro.slice(0, 200), item.interview, item.sns, item.presentation, item.model],
  );
  return toItem(row);
}

export async function listHistory(limit = 20): Promise<HistoryItem[]> {
  if (!hasDb()) return memory.slice(0, limit);
  const rows = await query(`SELECT ${COLUMNS} FROM polishes ORDER BY created_at DESC LIMIT $1`, [limit]);
  return rows.map(toItem);
}

export async function setLiked(id: number, key: CardKey, liked: boolean): Promise<HistoryItem | null> {
  if (!hasDb()) {
    const item = memory.find((h) => h.id === id);
    if (!item) return null;
    item.liked = liked ? [...new Set([...item.liked, key])] : item.liked.filter((k) => k !== key);
    return item;
  }
  const rows = await query(
    liked
      ? `UPDATE polishes SET liked = array_append(array_remove(liked, $2), $2) WHERE id = $1 RETURNING ${COLUMNS}`
      : `UPDATE polishes SET liked = array_remove(liked, $2) WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, key],
  );
  return rows[0] ? toItem(rows[0]) : null;
}
