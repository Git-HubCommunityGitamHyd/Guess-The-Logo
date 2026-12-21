"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Clock3, Heart, Lightbulb, Volume2, VolumeX, X, Zap } from "lucide-react";
import { buildDeck, getLogo, pointsForAnswer, type AnswerRecord, type GameMode, type GameResult } from "@/lib/game";
import { LogoMark } from "./logo-mark";

interface GameScreenProps {
  playerName: string;
  mode: GameMode;
  sound: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onComplete: (result: GameResult) => void;
}

type Phase = "answering" | "feedback";

function playTone(kind: "correct" | "wrong" | "hint") {
  try {
    const AudioContextClass = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.type = kind === "wrong" ? "sawtooth" : "sine";
    oscillator.frequency.setValueAtTime(kind === "correct" ? 520 : kind === "hint" ? 360 : 180, context.currentTime);
    if (kind === "correct") oscillator.frequency.exponentialRampToValueAtTime(820, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.055, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.18);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.18);
    oscillator.addEventListener("ended", () => void context.close());
  } catch {
    // Audio is optional; gameplay never depends on it.
  }
}

export function GameScreen({ playerName, mode, sound, onToggleSound, onExit, onComplete }: GameScreenProps) {
  const reduced = useReducedMotion() ?? false;
  const rounds = useMemo(() => buildDeck(mode), [mode]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("answering");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(mode.lives);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintsLeft, setHintsLeft] = useState(mode.hints);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(mode.seconds);
  const [lastPoints, setLastPoints] = useState(0);
  const [quitArmed, setQuitArmed] = useState(false);
  const roundStartedAt = useRef(0);
  const runStartedAt = useRef(0);
  const answeringRef = useRef(false);

  const round = rounds[index];
  const entry = getLogo(round.logoId);
  const options = useMemo(() => round.optionIds.map(getLogo), [round]);
  const currentCorrect = selectedId === entry.id;

  useEffect(() => {
    runStartedAt.current = performance.now();
  }, []);

  useEffect(() => {
    answeringRef.current = phase === "answering";
  }, [phase]);

  useEffect(() => {
    if (phase !== "answering") return;
    const now = performance.now();
    roundStartedAt.current = now;
    setTimeLeft(mode.seconds);
    if (mode.seconds === 0) return;
    const deadline = now + mode.seconds * 1000;
    const timer = window.setInterval(() => {
      setTimeLeft(Math.max(0, (deadline - performance.now()) / 1000));
    }, 100);
    return () => window.clearInterval(timer);
  }, [index, phase, mode.seconds]);

  const answer = useCallback((choice: string | null) => {
    if (!answeringRef.current) return;
    answeringRef.current = false;
    setPhase("feedback");
    setSelectedId(choice);
    const elapsedMs = Math.max(0, performance.now() - roundStartedAt.current);
    const boundedMs = mode.seconds > 0 ? Math.min(mode.seconds * 1000, elapsedMs) : Math.min(600_000, elapsedMs);
    const exactTimeLeft = mode.seconds > 0 ? Math.max(0, mode.seconds - boundedMs / 1000) : 0;
    const isCorrect = choice === entry.id;
    const points = isCorrect ? pointsForAnswer(exactTimeLeft, mode.seconds, streak, hintUsed) : 0;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const record: AnswerRecord = { logoId: entry.id, selectedId: choice, correct: isCorrect, timeMs: Math.round(boundedMs), points, hintUsed, streakAfter: nextStreak };
    setAnswers((current) => [...current, record]);
    setLastPoints(points);
    if (isCorrect) {
      setScore((current) => current + points);
      setCorrect((current) => current + 1);
      setStreak(nextStreak);
      setBestStreak((current) => Math.max(current, nextStreak));
    } else {
      setStreak(0);
      setLives((current) => Math.max(0, current - 1));
    }
    if (sound) playTone(isCorrect ? "correct" : "wrong");
  }, [entry.id, hintUsed, mode.seconds, sound, streak]);

  useEffect(() => {
    if (phase === "answering" && mode.seconds > 0 && timeLeft <= 0) answer(null);
  }, [answer, mode.seconds, phase, timeLeft]);

  const finishOrAdvance = useCallback(() => {
    if (phase !== "feedback") return;
    if (lives <= 0 || index + 1 >= rounds.length) {
      onComplete({ playerName, mode: mode.id, score, correct, total: answers.length, bestStreak, durationMs: Math.round(performance.now() - runStartedAt.current), answers });
      return;
    }
    setIndex((current) => current + 1);
    setSelectedId(null);
    setHintUsed(false);
    setEliminatedIds([]);
    setLastPoints(0);
    setPhase("answering");
  }, [answers, bestStreak, correct, index, lives, mode.id, onComplete, phase, playerName, rounds.length, score]);

  const useHint = useCallback(() => {
    if (phase !== "answering" || hintUsed || hintsLeft <= 0) return;
    const wrong = options.filter((option) => option.id !== entry.id);
    // Randomly retain one distractor so repeated hints do not always remove the same names.
    const retained = wrong[Math.floor(Math.random() * wrong.length)].id;
    setEliminatedIds(wrong.filter((option) => option.id !== retained).map((option) => option.id));
    setHintUsed(true);
    setHintsLeft((current) => Math.max(0, current - 1));
    if (sound) playTone("hint");
  }, [entry.id, hintUsed, hintsLeft, options, phase, sound]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (phase === "feedback" && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        finishOrAdvance();
        return;
      }
      if (phase !== "answering") return;
      if (["1", "2", "3", "4"].includes(event.key)) {
        const option = options[Number(event.key) - 1];
        if (option && !eliminatedIds.includes(option.id)) answer(option.id);
      }
      if (event.key.toLocaleLowerCase() === "h") useHint();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [answer, eliminatedIds, finishOrAdvance, options, phase, useHint]);

  const isLast = lives <= 0 || index + 1 >= rounds.length;

  return (
    <main className="min-h-[100svh] bg-ink px-3 py-3 text-paper sm:px-5 sm:py-5">
      <div className="mx-auto flex min-h-[calc(100svh-1.5rem)] max-w-[1180px] flex-col sm:min-h-[calc(100svh-2.5rem)]">
        <header className="flex items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <button onClick={() => quitArmed ? onExit() : setQuitArmed(true)} className={`flex items-center gap-2 rounded-full border px-3 py-2 text-[10px] font-black uppercase tracking-wider transition ${quitArmed ? "border-coral bg-coral text-ink" : "border-white/20 text-paper/60 hover:border-white/60 hover:text-white"}`}>
              {quitArmed ? <X size={14} /> : <ArrowLeft size={14} />}{quitArmed ? "Confirm quit" : "Quit"}
            </button>
            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-paper/45 sm:inline">{playerName} · {mode.name}</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-5">
            <div className="text-right"><span className="block font-mono text-xl font-black leading-none text-lime tabular-nums">{score.toLocaleString()}</span><span className="text-[8px] font-bold uppercase tracking-widest text-paper/40">score</span></div>
            <div className="flex items-center gap-1" aria-label={Number.isFinite(lives) ? `${lives} lives remaining` : "Unlimited lives"}>
              {Number.isFinite(lives) ? Array.from({ length: mode.lives }).map((_, heart) => <Heart key={heart} size={18} className={heart < lives ? "fill-coral text-coral" : "text-white/20"} />) : <span className="font-mono text-lg text-coral">∞</span>}
            </div>
            <button onClick={onToggleSound} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-paper/60 hover:text-white" aria-label={sound ? "Mute sound" : "Enable sound"}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
          </div>
        </header>

        <div className="flex items-center gap-4 py-4">
          <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-widest text-paper/55">Logo {String(index + 1).padStart(2, "0")} / {String(rounds.length).padStart(2, "0")}</span>
          <div className="flex flex-1 gap-1.5">{rounds.map((_, dot) => <span key={dot} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${dot < index ? "bg-lime" : dot === index ? "bg-paper" : "bg-white/12"}`} />)}</div>
          {streak > 1 && <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="flex shrink-0 items-center gap-1 font-mono text-xs font-black text-lime"><Zap size={13} fill="currentColor" />{streak}x</motion.span>}
        </div>

        <div className="grid flex-1 gap-4 pb-2 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
          <section className="relative min-h-[270px] overflow-hidden rounded-[1.8rem] border-2 border-paper bg-paper text-ink sm:min-h-[340px] lg:min-h-0">
            <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest">{entry.category} · {entry.difficulty}</span>
              {mode.seconds > 0 ? <span className={`flex items-center gap-1.5 font-mono text-sm font-black tabular-nums ${timeLeft < 5 && phase === "answering" ? "text-coral" : ""}`}><Clock3 size={15} />{phase === "feedback" ? "Stopped" : `${Math.ceil(timeLeft)}s`}</span> : <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-ink/50">Take your time</span>}
            </div>
            {mode.seconds > 0 && <div className="h-1.5 bg-ink/10"><div className={`h-full origin-left ${timeLeft < 5 ? "bg-coral" : "bg-lime"}`} style={{ width: `${phase === "feedback" ? 0 : (timeLeft / mode.seconds) * 100}%` }} /></div>}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${entry.id}-${phase}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.86, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.08 }}
                transition={{ type: "spring", stiffness: 180, damping: 20 }}
                className="relative grid h-[calc(100%-3.5rem)] min-h-[215px] place-items-center p-8 sm:min-h-[280px]"
                style={{ backgroundColor: phase === "feedback" ? entry.color : "#f7f4ed", color: phase === "feedback" ? (entry.ink === "dark" ? "#171717" : "#fff") : entry.color }}
              >
                <span className="absolute left-5 top-5 font-mono text-[9px] font-bold uppercase tracking-widest opacity-45">{phase === "feedback" ? "Completed mark" : `${entry.cuts.length} pieces removed`}</span>
                <LogoMark entry={entry} revealed={phase === "feedback"} className="h-36 w-36 sm:h-48 sm:w-48 lg:h-56 lg:w-56" />
                {phase === "feedback" && <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} className={`absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border-2 ${currentCorrect ? "border-ink bg-lime text-ink" : "border-white bg-coral text-ink"}`}>{currentCorrect ? <Check size={23} strokeWidth={3} /> : <X size={23} strokeWidth={3} />}</motion.div>}
              </motion.div>
            </AnimatePresence>
          </section>

          <section className="flex flex-col rounded-[1.8rem] border border-white/15 bg-white/[0.055] p-4 sm:p-6">
            <div className="min-h-[74px]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-lime">{phase === "answering" ? "Your turn" : currentCorrect ? `Nice one · +${lastPoints}` : selectedId === null ? "Time’s up" : "Not this time"}</p>
              <h1 className="mt-2 text-2xl font-black uppercase leading-none tracking-[-0.035em] sm:text-3xl">{phase === "answering" ? "Which brand is this?" : entry.name}</h1>
              {phase === "answering" && hintUsed && <motion.p initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-xs font-medium leading-relaxed text-lime/75">Clue: {entry.hint}</motion.p>}
              {phase === "feedback" && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-xs leading-relaxed text-paper/60 sm:text-sm"><p className="font-bold text-paper/80">Restored: {entry.missing.toLocaleLowerCase()}.</p><p className="mt-1">{entry.fact}</p></motion.div>}
            </div>

            <div className="mt-4 grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
              {options.map((option, optionIndex) => {
                const eliminated = eliminatedIds.includes(option.id) && phase === "answering";
                const isAnswer = option.id === entry.id;
                const isSelected = option.id === selectedId;
                const style = phase === "feedback" && isAnswer
                  ? "border-lime bg-lime text-ink"
                  : phase === "feedback" && isSelected
                    ? "border-coral bg-coral text-ink"
                    : eliminated
                      ? "border-white/10 text-paper/25"
                      : "border-white/20 bg-white/[0.035] hover:border-lime hover:bg-white/[0.09]";
                return (
                  <motion.button
                    key={option.id}
                    whileTap={!eliminated && phase === "answering" ? { scale: 0.98 } : undefined}
                    onClick={() => answer(option.id)}
                    disabled={phase === "feedback" || eliminated}
                    className={`relative flex min-h-[58px] items-center gap-3 rounded-2xl border-2 px-4 text-left text-sm font-black transition-colors sm:text-base ${style}`}
                  >
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg font-mono text-[10px] ${phase === "feedback" && (isAnswer || isSelected) ? "bg-ink text-paper" : "bg-white/10"}`}>{optionIndex + 1}</span>
                    <span className="flex-1">{option.name}</span>
                    {phase === "feedback" && isAnswer && <Check size={18} strokeWidth={3} />}
                    {phase === "feedback" && isSelected && !isAnswer && <X size={18} strokeWidth={3} />}
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-white/12 pt-4">
              {phase === "answering" ? (
                <div className="flex items-center justify-between gap-3">
                  <button onClick={useHint} disabled={hintUsed || hintsLeft <= 0} className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-black uppercase tracking-wide text-paper/75 transition hover:border-lime hover:text-lime disabled:cursor-not-allowed disabled:opacity-30"><Lightbulb size={16} /> 50 / 50 <span className="font-mono text-[9px] text-paper/40">({Number.isFinite(hintsLeft) ? hintsLeft : "∞"} left)</span></button>
                  <span className="hidden font-mono text-[9px] uppercase tracking-wider text-paper/35 sm:block">Keys 1–4 · H for hint</span>
                </div>
              ) : (
                <button onClick={finishOrAdvance} className="group flex w-full items-center justify-between rounded-full bg-lime py-2 pl-6 pr-2 text-ink transition hover:bg-white">
                  <span className="text-sm font-black uppercase tracking-wide">{isLast ? "See my result" : "Next logo"}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-paper transition-transform group-hover:translate-x-1"><ArrowRight size={19} /></span>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
