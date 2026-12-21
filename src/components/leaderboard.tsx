"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RefreshCw, Trophy, WifiOff } from "lucide-react";

export interface LeaderEntry {
  id: string;
  playerName: string;
  mode: string;
  score: number;
  correct: number;
  total: number;
  bestStreak: number;
  createdAt: string;
}

export function Leaderboard({ compact = false, refreshKey = 0, highlightId }: { compact?: boolean; refreshKey?: number; highlightId?: string }) {
  const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await fetch("/api/scores", { cache: "no-store" });
      const data = (await response.json()) as { ok: boolean; leaders?: LeaderEntry[] };
      if (!response.ok || !data.ok || !data.leaders) throw new Error("Unavailable");
      setLeaders(data.leaders);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const visible = compact ? leaders.slice(0, 5) : leaders.slice(0, 10);

  return (
    <div className={compact ? "" : "overflow-hidden rounded-[2rem] border-2 border-ink bg-paper shadow-[8px_8px_0_#171717]"}>
      {!compact && (
        <div className="flex items-center justify-between border-b-2 border-ink px-5 py-4 sm:px-7">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink/55">One best run per player</p>
            <h3 className="mt-1 flex items-center gap-2 text-xl font-black uppercase tracking-tight"><Trophy size={21} strokeWidth={2.5} /> Campus top 10</h3>
          </div>
          <button onClick={() => void load()} className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink transition hover:rotate-45 hover:bg-lime" aria-label="Refresh leaderboard">
            <RefreshCw size={17} />
          </button>
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {status === "loading" ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={compact ? "space-y-3" : "space-y-3 p-5 sm:p-7"} aria-label="Loading leaderboard">
            {[0, 1, 2, 3].slice(0, compact ? 3 : 4).map((row) => <div key={row} className="h-14 animate-pulse rounded-2xl bg-ink/8" />)}
          </motion.div>
        ) : status === "error" ? (
          <motion.div key="error" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={compact ? "py-5" : "p-7 text-center"}>
            <WifiOff className={compact ? "mb-3" : "mx-auto mb-3"} size={25} />
            <p className="text-sm font-bold">The board is taking a breather.</p>
            <p className="mt-1 text-xs leading-relaxed text-ink/60">The game still works. Your recent results remain on this device.</p>
            <button onClick={() => void load()} className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-xs font-black uppercase tracking-wide hover:bg-lime"><RefreshCw size={14} /> Retry</button>
          </motion.div>
        ) : visible.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={compact ? "py-4" : "p-10 text-center"}>
            <p className="font-black">The top spot is wide open.</p>
            <p className="mt-1 text-sm text-ink/60">Finish a Stall Run to put the first name here.</p>
          </motion.div>
        ) : (
          <motion.ol key="ready" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.055 } } }} className={compact ? "space-y-2" : "divide-y divide-ink/10 px-5 sm:px-7"}>
            {visible.map((entry, index) => (
              <motion.li
                key={entry.id}
                variants={{ hidden: { opacity: 0, x: 18 }, show: { opacity: 1, x: 0 } }}
                className={`${compact ? "flex items-center gap-3 rounded-2xl border border-ink/12 bg-white/65 p-3" : "flex items-center gap-4 py-4"} ${highlightId === entry.id ? "bg-lime/35" : ""}`}
              >
                <span className={`grid shrink-0 place-items-center font-mono text-xs font-black ${compact ? "h-9 w-9 rounded-xl" : "h-10 w-10 rounded-full"} ${index < 3 ? "border-2 border-ink bg-lime" : "bg-ink/7"}`}>{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black">{entry.playerName}{highlightId === entry.id && <span className="ml-2 text-[10px] uppercase tracking-wider text-ink/55">You</span>}</p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-ink/50">{entry.mode === "blitz" ? "Blitz" : "Stall run"} · {entry.correct}/{entry.total} correct</p>
                </div>
                <div className="text-right"><span className="font-mono text-lg font-black tabular-nums">{entry.score.toLocaleString()}</span><span className="block text-[9px] font-bold uppercase tracking-widest text-ink/45">points</span></div>
              </motion.li>
            ))}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
}
