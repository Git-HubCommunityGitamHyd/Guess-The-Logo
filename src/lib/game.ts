import { LOGOS, LOGO_MAP, type LogoEntry } from "@/data/logos";

export type GameModeId = "stall" | "chill" | "blitz";

export interface GameMode {
  id: GameModeId;
  name: string;
  strapline: string;
  description: string;
  rounds: number;
  seconds: number;
  lives: number;
  hints: number;
  ranked: boolean;
}

export const GAME_MODES: Record<GameModeId, GameMode> = {
  stall: {
    id: "stall",
    name: "Stall Run",
    strapline: "The recommended 2-minute challenge",
    description: "8 logos · 20 seconds each · 3 lives · 2 hints",
    rounds: 8,
    seconds: 20,
    lives: 3,
    hints: 2,
    ranked: true,
  },
  chill: {
    id: "chill",
    name: "Practice",
    strapline: "No timer. No pressure. Learn the marks.",
    description: "8 logos · unlimited time · unlimited hints · unranked",
    rounds: 8,
    seconds: 0,
    lives: Number.POSITIVE_INFINITY,
    hints: Number.POSITIVE_INFINITY,
    ranked: false,
  },
  blitz: {
    id: "blitz",
    name: "Blitz",
    strapline: "For returning logo-spotters who want a faster run.",
    description: "10 logos · 10 seconds each · 1 life · 1 hint",
    rounds: 10,
    seconds: 10,
    lives: 1,
    hints: 1,
    ranked: true,
  },
};

export interface GameRound {
  logoId: string;
  optionIds: string[];
}

export interface AnswerRecord {
  logoId: string;
  selectedId: string | null;
  correct: boolean;
  timeMs: number;
  points: number;
  hintUsed: boolean;
  streakAfter: number;
}

export interface GameResult {
  playerName: string;
  mode: GameModeId;
  score: number;
  correct: number;
  total: number;
  bestStreak: number;
  durationMs: number;
  answers: AnswerRecord[];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

function optionsFor(answer: LogoEntry): string[] {
  const others = LOGOS.filter((entry) => entry.id !== answer.id);
  const sameCategory = shuffle(others.filter((entry) => entry.category === answer.category));
  const differentCategory = shuffle(others.filter((entry) => entry.category !== answer.category));
  const distractors = [...sameCategory, ...differentCategory].slice(0, 3);
  return shuffle([answer.id, ...distractors.map((entry) => entry.id)]);
}

export function buildDeck(mode: GameMode): GameRound[] {
  const easy = shuffle(LOGOS.filter((entry) => entry.difficulty === "Easy"));
  const medium = shuffle(LOGOS.filter((entry) => entry.difficulty === "Medium"));
  const tricky = shuffle(LOGOS.filter((entry) => entry.difficulty === "Tricky"));
  const opening = easy.slice(0, Math.min(2, mode.rounds));
  const selected = new Set(opening.map((entry) => entry.id));
  const middleCount = Math.max(0, Math.min(mode.rounds - opening.length, mode.rounds - 4));
  const middle = shuffle([...easy.slice(2), ...medium]).filter((entry) => !selected.has(entry.id)).slice(0, middleCount);
  middle.forEach((entry) => selected.add(entry.id));
  const closing = shuffle([...tricky, ...medium, ...easy]).filter((entry) => !selected.has(entry.id)).slice(0, mode.rounds - opening.length - middle.length);
  return [...opening, ...middle, ...closing].map((entry) => ({ logoId: entry.id, optionIds: optionsFor(entry) }));
}

export function pointsForAnswer(timeLeft: number, totalSeconds: number, streakBefore: number, hintUsed: boolean): number {
  const speedBonus = totalSeconds > 0 ? Math.round(Math.max(0, timeLeft / totalSeconds) * 100) : 50;
  const streakBonus = Math.min(streakBefore, 5) * 25;
  return Math.max(50, 100 + speedBonus + streakBonus - (hintUsed ? 50 : 0));
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
}

export function achievementsFor(result: GameResult): Achievement[] {
  const unlocked: Achievement[] = [];
  const answered = result.answers.length;
  const averageMs = answered ? result.answers.reduce((sum, answer) => sum + answer.timeMs, 0) / answered : 0;
  if (result.total > 0 && result.correct === result.total) unlocked.push({ id: "clean-sweep", name: "Clean Sweep", description: "Every logo in the run, correct." });
  if (result.bestStreak >= 4) unlocked.push({ id: "hot-streak", name: "On a Roll", description: "Four correct answers in a row." });
  if (result.correct >= 5 && averageMs < 7000) unlocked.push({ id: "quick-eye", name: "Quick Eye", description: "Five correct with a sub-7-second average." });
  if (result.correct >= 6 && result.answers.every((answer) => !answer.hintUsed)) unlocked.push({ id: "no-lifelines", name: "No Lifelines", description: "Six or more correct without a hint." });
  if (result.mode === "blitz" && result.correct >= 8) unlocked.push({ id: "blitz-brain", name: "Blitz Brain", description: "Eight correct answers in Blitz mode." });
  return unlocked;
}

export function getLogo(id: string): LogoEntry {
  const entry = LOGO_MAP.get(id);
  if (!entry) throw new Error(`Unknown logo: ${id}`);
  return entry;
}
