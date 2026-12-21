"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Award, Check, ChevronDown, Clipboard, Clock3, RotateCcw, Share2, WifiOff, X, Zap } from "lucide-react";
import { achievementsFor, GAME_MODES, getLogo, type GameResult } from "@/lib/game";
import { Leaderboard } from "./leaderboard";
import { LogoMark } from "./logo-mark";

interface ResultsScreenProps {
  result: GameResult;
  onReplay: () => void;
  onHome: () => void;
}

export function ResultsScreen({ result, onReplay, onHome }: ResultsScreenProps) {
  const [saveStatus, setSaveStatus] = useState<"saving" | "saved" | "offline" | "practice">(result.mode === "chill" ? "practice" : "saving");
  const [savedId, setSavedId] = useState<string>();
  const [displayScore, setDisplayScore] = useState(result.score);
  const [refreshKey, setRefreshKey] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [toast, setToast] = useState("");
  const posted = useRef(false);
  const achievements = achievementsFor(result);
  const accuracy = result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const averageSeconds = result.answers.length ? result.answers.reduce((sum, answer) => sum + answer.timeMs, 0) / result.answers.length / 1000 : 0;
  const headline = accuracy === 100 ? "Certified logo spotter." : accuracy >= 70 ? "Seriously sharp eye." : accuracy >= 40 ? "Good run. Go again?" : "The vault is your friend.";

  useEffect(() => {
    if (result.mode === "chill" || posted.current) return;
    posted.current = true;
    const save = async () => {
      try {
        const response = await fetch("/api/scores", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result) });
        const data = (await response.json()) as { ok: boolean; id?: string; score?: number };
        if (!response.ok || !data.ok) throw new Error("Save unavailable");
        setSavedId(data.id);
        if (typeof data.score === "number") setDisplayScore(data.score);
        setSaveStatus("saved");
        setRefreshKey((current) => current + 1);
      } catch {
        setSaveStatus("offline");
      }
    };
    void save();
  }, [result]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const share = async () => {
    const text = `I scored ${displayScore.toLocaleString()} points in Guess What’s Missing — ${result.correct}/${result.total} logos and a ${result.bestStreak}x best streak. Can you beat my run?`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Guess What’s Missing", text, url: window.location.origin });
        setToast("Result shared");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text} ${window.location.origin}`);
        setToast("Result copied to clipboard");
      } else {
        setToast("Sharing is unavailable here — take a screenshot instead");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setToast("Could not share — take a screenshot instead");
    }
  };

  return (
    <main className="min-h-screen bg-paper px-4 py-5 text-ink sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        <header className="flex items-center justify-between border-b-2 border-ink pb-4">
          <button onClick={onHome} className="flex items-center gap-2 text-xs font-black uppercase tracking-wider"><ArrowLeft size={16} /> Back to the vault</button>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink/50">{GAME_MODES[result.mode].name} · {result.playerName}</span>
        </header>

        <section className="grid gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-16">
          <div>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="font-mono text-[11px] font-black uppercase tracking-[0.18em] text-coral">Run complete · {accuracy}% accuracy</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="mt-3 max-w-2xl text-[clamp(3.3rem,7vw,7rem)] font-black uppercase leading-[0.82] tracking-[-0.065em]">{headline}</motion.h1>
            <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.18, type: "spring" }} className="mt-8 flex w-fit items-end gap-3 rounded-[2rem] border-2 border-ink bg-lime px-6 py-5 shadow-[7px_7px_0_#171717]">
              <span className="font-mono text-6xl font-black leading-none tracking-[-0.07em] sm:text-7xl">{displayScore.toLocaleString()}</span><span className="pb-1 text-xs font-black uppercase tracking-widest">points</span>
            </motion.div>

            <div className="mt-8 grid grid-cols-3 divide-x divide-ink/20 border-y-2 border-ink py-4">
              <div><p className="font-mono text-2xl font-black">{result.correct}/{result.total}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-ink/50">Correct</p></div>
              <div className="pl-4"><p className="flex items-center gap-1 font-mono text-2xl font-black"><Zap size={18} />{result.bestStreak}x</p><p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-ink/50">Best streak</p></div>
              <div className="pl-4"><p className="flex items-center gap-1 font-mono text-2xl font-black"><Clock3 size={17} />{averageSeconds.toFixed(1)}s</p><p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-ink/50">Avg. answer</p></div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button onClick={onReplay} className="group flex flex-1 items-center justify-between rounded-full bg-ink py-2 pl-6 pr-2 text-paper"><span className="text-sm font-black uppercase tracking-wide">Play again</span><span className="grid h-11 w-11 place-items-center rounded-full bg-lime text-ink transition-transform group-hover:rotate-180"><RotateCcw size={18} /></span></button>
              <button onClick={() => void share()} className="flex items-center justify-center gap-2 rounded-full border-2 border-ink px-6 py-3 text-sm font-black uppercase tracking-wide hover:bg-white"><Share2 size={17} /> Share result</button>
            </div>

            <div className={`mt-4 flex items-center gap-2 text-xs font-bold ${saveStatus === "offline" ? "text-coral" : "text-ink/55"}`} role="status">
              {saveStatus === "saving" && <><span className="h-3 w-3 animate-spin rounded-full border-2 border-ink/20 border-t-ink" /> Saving your run to the campus board…</>}
              {saveStatus === "saved" && <><Check size={15} className="text-green-700" /> Run saved to the campus board.</>}
              {saveStatus === "offline" && <><WifiOff size={15} /> Online save unavailable. This result is still stored on this device.</>}
              {saveStatus === "practice" && <><Clipboard size={15} /> Practice complete — unranked, so the campus board is unchanged.</>}
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-[2rem] border-2 border-ink bg-coral p-5 shadow-[7px_7px_0_#171717] sm:p-6">
              <div className="flex items-center gap-2"><Award size={22} /><h2 className="text-lg font-black uppercase tracking-tight">Run badges</h2></div>
              {achievements.length ? <div className="mt-4 grid gap-2 sm:grid-cols-2">{achievements.map((badge, index) => <motion.div key={badge.id} initial={{ opacity: 0, rotate: -4, scale: 0.9 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ delay: 0.35 + index * 0.08 }} className="rounded-2xl border-2 border-ink bg-paper p-3"><p className="text-sm font-black">{badge.name}</p><p className="mt-1 text-[11px] leading-snug text-ink/60">{badge.description}</p></motion.div>)}</div> : <p className="mt-3 text-sm font-medium leading-relaxed">No badge this time. A four-answer streak earns <strong>On a Roll</strong>; six hint-free correct answers earns <strong>No Lifelines</strong>.</p>}
            </section>
            <Leaderboard refreshKey={refreshKey} highlightId={savedId} />
          </div>
        </section>

        <section className="border-t-2 border-ink py-6">
          <button onClick={() => setReviewOpen((current) => !current)} className="flex w-full items-center justify-between text-left"><div><p className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink/50">Learn from the run</p><h2 className="mt-1 text-2xl font-black uppercase tracking-tight">Review your {result.answers.length} logos</h2></div><motion.span animate={{ rotate: reviewOpen ? 180 : 0 }} className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink"><ChevronDown size={20} /></motion.span></button>
          <AnimatePresence initial={false}>
            {reviewOpen && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-4">{result.answers.map((answer, index) => { const entry = getLogo(answer.logoId); return <motion.article key={`${answer.logoId}-${index}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="overflow-hidden rounded-2xl border-2 border-ink bg-white"><div className="relative grid h-28 place-items-center" style={{ backgroundColor: entry.color, color: entry.ink === "dark" ? "#171717" : "#fff" }}><LogoMark entry={entry} revealed decorative className="h-16 w-16" /><span className={`absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full ${answer.correct ? "bg-lime" : "bg-coral"} text-ink`}>{answer.correct ? <Check size={15} /> : <X size={15} />}</span></div><div className="p-3"><p className="font-black">{entry.name}</p><p className="mt-1 font-mono text-[9px] uppercase tracking-wide text-ink/50">{(answer.timeMs / 1000).toFixed(1)}s · +{answer.points} pts {answer.hintUsed ? "· hint" : ""}</p>{!answer.correct && <p className="mt-2 text-[11px] text-ink/60">Your pick: {answer.selectedId ? getLogo(answer.selectedId).name : "No answer"}</p>}</div></motion.article>; })}</div></motion.div>}
          </AnimatePresence>
        </section>

        <div className="flex justify-end pb-4"><button onClick={onReplay} className="group flex items-center gap-2 text-xs font-black uppercase tracking-wider">Another quick run <ArrowRight size={16} className="transition group-hover:translate-x-1" /></button></div>
      </div>
      <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 10, x: "-50%" }} className="fixed bottom-6 left-1/2 z-50 rounded-full border-2 border-ink bg-lime px-5 py-3 text-xs font-black shadow-[4px_4px_0_#171717]" role="status">{toast}</motion.div>}</AnimatePresence>
    </main>
  );
}
