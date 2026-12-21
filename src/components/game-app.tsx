"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Award, Camera, Code2, Gamepad2, MousePointer2, Play, Timer, Volume2, VolumeX, Zap } from "lucide-react";
import { GAME_MODES, achievementsFor, type GameModeId, type GameResult } from "@/lib/game";
import { Hero } from "./hero";
import { Collection } from "./collection";
import { Leaderboard } from "./leaderboard";
import { StartModal } from "./start-modal";
import { GameScreen } from "./game-screen";
import { ResultsScreen } from "./results-screen";

const PROFILE_KEY = "guess-missing-profile-v2";
const HISTORY_KEY = "guess-missing-history-v2";

interface StoredStats {
  games: number;
  bestScore: number;
  totalCorrect: number;
  badges: string[];
}

const emptyStats: StoredStats = { games: 0, bestScore: 0, totalCorrect: 0, badges: [] };

export function GameApp() {
  const [screen, setScreen] = useState<"home" | "playing" | "results">("home");
  const [setupOpen, setSetupOpen] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [selectedMode, setSelectedMode] = useState<GameModeId>("stall");
  const [sound, setSound] = useState(true);
  const [runKey, setRunKey] = useState(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [stats, setStats] = useState<StoredStats>(emptyStats);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const profile = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null") as { name?: string; mode?: GameModeId; sound?: boolean; stats?: StoredStats } | null;
      if (profile) {
        if (typeof profile.name === "string") setPlayerName(profile.name);
        if (profile.mode && profile.mode in GAME_MODES) setSelectedMode(profile.mode);
        if (typeof profile.sound === "boolean") setSound(profile.sound);
        if (profile.stats) setStats({ ...emptyStats, ...profile.stats });
      }
    } catch {
      // A damaged local profile should never prevent a new player from starting.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ name: playerName, mode: selectedMode, sound, stats }));
  }, [hydrated, playerName, selectedMode, sound, stats]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [screen]);

  const openSetup = useCallback((mode?: GameModeId) => {
    if (mode) setSelectedMode(mode);
    setSetupOpen(true);
  }, []);
  const closeSetup = useCallback(() => setSetupOpen(false), []);

  const beginRun = useCallback((name: string, mode: GameModeId) => {
    setPlayerName(name);
    setSelectedMode(mode);
    setSetupOpen(false);
    setResult(null);
    setRunKey((current) => current + 1);
    setScreen("playing");
  }, []);

  const completeRun = useCallback((run: GameResult) => {
    setResult(run);
    setScreen("results");
    setStats((current) => ({
      games: current.games + 1,
      bestScore: Math.max(current.bestScore, run.score),
      totalCorrect: current.totalCorrect + run.correct,
      badges: Array.from(new Set([...current.badges, ...achievementsFor(run).map((badge) => badge.id)])),
    }));
    try {
      const previous = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as GameResult[];
      localStorage.setItem(HISTORY_KEY, JSON.stringify([run, ...(Array.isArray(previous) ? previous : [])].slice(0, 5)));
    } catch {
      // Online saving still proceeds if this browser blocks local storage.
    }
  }, []);

  const replay = useCallback(() => {
    setResult(null);
    setRunKey((current) => current + 1);
    setScreen("playing");
  }, []);

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {screen === "playing" ? (
          <motion.div key={`game-${runKey}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <GameScreen playerName={playerName} mode={GAME_MODES[selectedMode]} sound={sound} onToggleSound={() => setSound((current) => !current)} onExit={() => setScreen("home")} onComplete={completeRun} />
          </motion.div>
        ) : screen === "results" && result ? (
          <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <ResultsScreen result={result} onReplay={replay} onHome={() => { setResult(null); setScreen("home"); }} />
          </motion.div>
        ) : (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-clip">
            <header className="absolute inset-x-0 top-0 z-50 border-b border-ink/15 bg-paper/80 backdrop-blur-lg">
              <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
                <a href="#top" className="flex items-center gap-3" aria-label="Guess What's Missing home">
                  <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border-2 border-ink bg-lime text-xl font-black">G<span className="absolute -right-1 top-1/2 h-3 w-5 -translate-y-1/2 bg-paper" /></span>
                  <span className="leading-none"><span className="block text-sm font-black uppercase tracking-[-0.03em]">Guess what’s missing</span><span className="mt-1 block font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-ink/50">GitHub Community · GITAM HYD</span></span>
                </a>
                <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation"><a className="text-xs font-black uppercase tracking-wide hover:text-coral" href="#how-it-works">How to play</a><a className="text-xs font-black uppercase tracking-wide hover:text-coral" href="#collection">Logo vault</a><a className="text-xs font-black uppercase tracking-wide hover:text-coral" href="#leaderboard">Leaderboard</a></nav>
                <div className="flex items-center gap-2">
                  <button onClick={() => setSound((current) => !current)} className="grid h-10 w-10 place-items-center rounded-full border border-ink/25 hover:border-ink hover:bg-white" aria-label={sound ? "Mute sound" : "Enable sound"}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
                  <button onClick={() => openSetup()} className="flex items-center gap-2 rounded-full border-2 border-ink bg-ink px-4 py-2.5 text-xs font-black uppercase tracking-wide text-paper transition hover:bg-smoke hover:text-ink sm:px-5"><Play size={13} fill="currentColor" /> Play</button>
                </div>
              </div>
            </header>

            <div id="top"><Hero onPlay={() => openSetup()} /></div>

            <section id="how-it-works" className="scroll-mt-16 border-b-2 border-ink bg-lime px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
              <div className="mx-auto max-w-[1440px]">
                <motion.div initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.65 }} className="grid gap-7 lg:grid-cols-[1fr_0.55fr] lg:items-end">
                  <div><p className="font-mono text-[11px] font-black uppercase tracking-[0.18em]">No design degree required</p><h2 className="mt-4 text-[clamp(3rem,7vw,7.2rem)] font-black uppercase leading-[0.84] tracking-[-0.065em]">Spot it.<br />Tap it. Beat it.</h2></div>
                  <p className="max-w-md text-base font-medium leading-relaxed text-ink/65">Built for a busy stall and a first-time player. Every answer is a big tappable name, every reveal teaches you something, and a full Stall Run takes about two minutes.</p>
                </motion.div>
                <div className="mt-14 grid gap-4 md:grid-cols-3">
                  {[
                    { number: "01", icon: MousePointer2, title: "Read the shape", copy: "A familiar vector logo loses three regions, then ten slices shift, rotate, shear and ghost in grayscale. Its category and difficulty give you a starting clue." },
                    { number: "02", icon: Timer, title: "Trust your first instinct", copy: "Choose from four brand names before the timer runs out. Stuck? Use a 50/50 hint to remove two wrong answers." },
                    { number: "03", icon: Zap, title: "Build a streak", copy: "Fast answers earn up to 100 speed points. Consecutive correct answers add up to 125 bonus points per logo." },
                  ].map((step, index) => (
                    <motion.article key={step.number} initial={{ opacity: 0, y: 70, rotate: index === 1 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ delay: index * 0.12, duration: 0.6 }} className="rounded-[2rem] border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_#171717] sm:p-7">
                      <div className="flex items-center justify-between"><span className="font-mono text-xs font-black text-ink/45">{step.number}</span><step.icon size={25} strokeWidth={2.2} /></div><h3 className="mt-12 text-2xl font-black uppercase tracking-[-0.035em]">{step.title}</h3><p className="mt-3 text-sm leading-relaxed text-ink/65">{step.copy}</p>
                    </motion.article>
                  ))}
                </div>
              </div>
            </section>

            <section className="border-b-2 border-ink px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
              <div className="mx-auto max-w-[1440px]">
                <motion.div initial={{ opacity: 0, x: -45 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.3 }} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-mono text-[11px] font-black uppercase tracking-[0.18em] text-coral">Pick your pace</p><h2 className="mt-3 text-[clamp(2.7rem,5vw,5.5rem)] font-black uppercase leading-none tracking-[-0.06em]">Three ways in.</h2></div><p className="max-w-sm text-sm leading-relaxed text-ink/60">Practice first if you like. Only Stall Run and Blitz scores join the online campus board.</p></motion.div>
                <div className="mt-10 grid gap-4 lg:grid-cols-3">
                  {Object.values(GAME_MODES).map((mode, index) => (
                    <motion.button key={mode.id} onClick={() => openSetup(mode.id)} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className={`group rounded-[2rem] border-2 border-ink p-6 text-left transition hover:-translate-y-2 hover:shadow-[7px_7px_0_#171717] sm:p-7 ${mode.id === "stall" ? "bg-smoke" : mode.id === "chill" ? "bg-paper" : "bg-ink text-paper"}`}>
                      <div className="flex items-start justify-between"><span className={`rounded-full border px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest ${mode.id === "blitz" ? "border-white/30" : "border-ink/30"}`}>{mode.id === "stall" ? "Start here" : mode.id === "chill" ? "Unranked" : "Ranked"}</span><Gamepad2 size={27} /></div><h3 className="mt-12 text-3xl font-black uppercase tracking-[-0.045em]">{mode.name}</h3><p className={`mt-3 min-h-10 text-sm leading-relaxed ${mode.id === "blitz" ? "text-paper/60" : "text-ink/65"}`}>{mode.strapline}</p><p className={`mt-5 border-t pt-4 font-mono text-[9px] font-bold uppercase leading-relaxed tracking-wider ${mode.id === "blitz" ? "border-white/20 text-paper/50" : "border-ink/15 text-ink/50"}`}>{mode.description}</p><span className="mt-6 flex items-center gap-2 text-xs font-black uppercase tracking-wide">Choose {mode.name}<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
                    </motion.button>
                  ))}
                </div>
              </div>
            </section>

            <Collection />

            <section id="leaderboard" className="scroll-mt-16 border-b-2 border-ink bg-[#e5e5e5] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
              <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                <motion.div initial={{ opacity: 0, x: -45 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.3 }}>
                  <p className="font-mono text-[11px] font-black uppercase tracking-[0.18em] text-coral">Your name. Your bragging rights.</p><h2 className="mt-4 text-[clamp(3rem,6vw,6rem)] font-black uppercase leading-[0.85] tracking-[-0.065em]">Own the<br />stall board.</h2><p className="mt-6 max-w-md text-sm leading-relaxed text-ink/65">The board keeps each player’s highest ranked run, so replaying can only help your position. Tied scores go to the player who got there first.</p>
                  <div className="mt-8 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border-2 border-ink bg-paper p-3"><p className="font-mono text-2xl font-black">{stats.games}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-ink/50">Local runs</p></div>
                    <div className="rounded-2xl border-2 border-ink bg-lime p-3"><p className="font-mono text-2xl font-black">{stats.bestScore}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-ink/50">Your best</p></div>
                    <div className="rounded-2xl border-2 border-ink bg-paper p-3"><p className="flex items-center gap-1 font-mono text-2xl font-black"><Award size={18} />{stats.badges.length}</p><p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-ink/50">Badges</p></div>
                  </div>
                  <button onClick={() => openSetup()} className="group mt-7 flex items-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 text-paper"><span className="text-xs font-black uppercase tracking-wide">Chase the top spot</span><span className="grid h-10 w-10 place-items-center rounded-full bg-lime text-ink"><ArrowUpRight size={18} /></span></button>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 45, rotate: 2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, amount: 0.2 }}><Leaderboard /></motion.div>
              </div>
            </section>

            <footer className="bg-paper px-4 py-10 sm:px-6 lg:px-10">
              <div className="mx-auto max-w-[1440px]">
                <div className="flex flex-col gap-8 border-b border-ink/20 pb-8 md:flex-row md:items-end md:justify-between"><div><p className="text-3xl font-black uppercase tracking-[-0.05em]">Made for curious minds.</p><p className="mt-2 text-sm text-ink/55">A GitHub Community GITAM Hyderabad stall experience.</p></div><div className="flex gap-3"><a href="https://github.com/Git-HubCommunityGitamHyd/Guess-The-Logo" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-xs font-black uppercase hover:bg-lime"><Code2 size={16} /> Source</a><a href="https://www.instagram.com/github.gitam.hyd/" target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 text-xs font-black uppercase hover:bg-lime"><Camera size={16} /> Community</a></div></div>
                <div className="mt-5 flex flex-col gap-2 font-mono text-[9px] uppercase leading-relaxed tracking-wider text-ink/45 sm:flex-row sm:justify-between"><p>Local SVG puzzles · PostgreSQL scores · Keyboard friendly</p><p>Brand marks belong to their owners · Vector data via Simple Icons · Educational campus use</p></div>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      <StartModal open={setupOpen} initialName={playerName} initialMode={selectedMode} sound={sound} onToggleSound={() => setSound((current) => !current)} onClose={closeSetup} onStart={beginRun} />
    </>
  );
}
