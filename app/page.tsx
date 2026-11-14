"use client";

import { useEffect, useState } from "react";
import type { PolishResult } from "./api/polish/route";
import type { CardKey, HistoryItem } from "@/lib/store";
import styles from "./page.module.css";

const CARDS = [
  { key: "interview", label: "면접용" },
  { key: "sns", label: "SNS용" },
  { key: "presentation", label: "발표용" },
] as const;

// 저장에 성공하면 id·liked가 붙어서 온다.
type Result = PolishResult & Partial<Pick<HistoryItem, "id" | "liked" | "intro" | "createdAt">>;

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [onlyLiked, setOnlyLiked] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/history")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => Array.isArray(data) && setHistory(data))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      // 서버가 빈 응답을 보내도 res.json()에서 터지지 않게 텍스트로 먼저 받는다.
      const raw = await res.text();
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(`서버 응답을 읽지 못했습니다. (${res.status}) 다시 시도해 주세요.`);
      }
      if (!res.ok) throw new Error(data.error ?? "다듬기에 실패했습니다.");
      setResult(data);
      if (data.id) setHistory((prev) => [data, ...prev.filter((h) => h.id !== data.id)]);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "다듬기에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleLike(id: number, key: CardKey, liked: boolean) {
    const apply = (item: HistoryItem) => setHistory((prev) => prev.map((h) => (h.id === item.id ? item : h)));
    try {
      const res = await fetch(`/api/history/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, liked }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "좋아요를 저장하지 못했습니다.");
      const item = data as HistoryItem;
      apply(item);
      setResult((prev) => (prev && prev.id === item.id ? { ...prev, liked: item.liked } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : "좋아요를 저장하지 못했습니다.");
    }
  }

  const shown = onlyLiked ? history.filter((h) => h.liked.length > 0) : history;

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>한 줄 자기소개 다듬기</h1>
      <p className={styles.subtitle}>자기소개 한 줄을 넣으면 면접용 · SNS용 · 발표용으로 다듬어 드려요.</p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="예) 경영학과 3학년이고, 데이터로 문제 푸는 걸 좋아합니다"
          maxLength={200}
        />
        <button className={styles.button} disabled={loading || !text.trim()}>
          {loading ? "다듬는 중…" : "다듬기"}
        </button>
      </form>

      {error && <p className={styles.error}>{error}</p>}

      {result && (
        <>
          <div className={styles.cards}>
            {CARDS.map(({ key, label }) => (
              <section key={key} className={styles.card}>
                <div className={styles.cardHead}>
                  <h2 className={styles.cardLabel}>{label}</h2>
                  {result.id && (
                    <LikeButton
                      liked={!!result.liked?.includes(key)}
                      onClick={(liked) => toggleLike(result.id!, key, liked)}
                    />
                  )}
                </div>
                <p className={styles.cardText}>{result[key]}</p>
              </section>
            ))}
          </div>
          <p className={styles.model}>
            답한 모델 — <code>{result.model}</code>
          </p>
        </>
      )}

      <section className={styles.history}>
        <div className={styles.historyHead}>
          <h2 className={styles.historyTitle}>최근 기록</h2>
          <label className={styles.filter}>
            <input type="checkbox" checked={onlyLiked} onChange={(e) => setOnlyLiked(e.target.checked)} />
            ♥ 표시한 것만
          </label>
        </div>
        {shown.length === 0 ? (
          <p className={styles.empty}>{onlyLiked ? "♥ 표시한 기록이 없어요." : "아직 기록이 없어요."}</p>
        ) : (
          <ul className={styles.historyList}>
            {shown.map((h) => (
              <li key={h.id} className={styles.historyItem}>
                <p className={styles.historyIntro}>
                  “{h.intro}” <span className={styles.historyMeta}>· {formatTime(h.createdAt)} · {h.model}</span>
                </p>
                <ul className={styles.historyResults}>
                  {CARDS.filter(({ key }) => !onlyLiked || h.liked.includes(key)).map(({ key, label }) => (
                    <li key={key} className={styles.historyRow}>
                      <LikeButton liked={h.liked.includes(key)} onClick={(liked) => toggleLike(h.id, key, liked)} />
                      <span className={styles.historyLabel}>{label}</span>
                      <span>{h[key]}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function LikeButton({ liked, onClick }: { liked: boolean; onClick: (liked: boolean) => void }) {
  return (
    <button
      type="button"
      className={`${styles.like} ${liked ? styles.liked : ""}`}
      onClick={() => onClick(!liked)}
      aria-pressed={liked}
      aria-label={liked ? "좋아요 해제" : "좋아요"}
    >
      {liked ? "♥" : "♡"}
    </button>
  );
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}
