import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { gameAnswers, gameRuns } from "@/db/schema";
import { LOGO_MAP } from "@/data/logos";
import { GAME_MODES, pointsForAnswer, type GameModeId } from "@/lib/game";

export const dynamic = "force-dynamic";

async function leaderboard() {
  const rows = await db
    .select({
      id: gameRuns.id,
      playerName: gameRuns.playerName,
      mode: gameRuns.mode,
      score: gameRuns.score,
      correct: gameRuns.correct,
      total: gameRuns.total,
      bestStreak: gameRuns.bestStreak,
      createdAt: gameRuns.createdAt,
    })
    .from(gameRuns)
    .orderBy(desc(gameRuns.score), asc(gameRuns.createdAt))
    .limit(80);

  const seen = new Set<string>();
  return rows
    .filter((row) => {
      if (row.mode === "chill") return false;
      const key = row.playerName.toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 12);
}

export async function GET() {
  try {
    return Response.json({ ok: true, leaders: await leaderboard() });
  } catch (error) {
    console.error("Leaderboard query failed", error);
    return Response.json({ ok: false, message: "The leaderboard is reconnecting. Try again in a moment." }, { status: 503 });
  }
}

interface IncomingAnswer {
  logoId?: unknown;
  selectedId?: unknown;
  timeMs?: unknown;
  hintUsed?: unknown;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { playerName?: unknown; mode?: unknown; durationMs?: unknown; answers?: unknown };
    const playerName = typeof body.playerName === "string" ? body.playerName.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 18) : "";
    const modeId = typeof body.mode === "string" && body.mode in GAME_MODES ? (body.mode as GameModeId) : null;
    if (playerName.length < 2 || !modeId || !Array.isArray(body.answers) || body.answers.length < 1 || body.answers.length > 12) {
      return Response.json({ ok: false, message: "That run could not be validated." }, { status: 400 });
    }

    const mode = GAME_MODES[modeId];
    const incoming = body.answers as IncomingAnswer[];
    let streak = 0;
    let bestStreak = 0;
    let hintsUsed = 0;
    const verified = incoming.map((answer, position) => {
      if (typeof answer.logoId !== "string" || !LOGO_MAP.has(answer.logoId)) throw new Error("Unknown logo in run");
      if (answer.selectedId !== null && (typeof answer.selectedId !== "string" || !LOGO_MAP.has(answer.selectedId))) throw new Error("Unknown answer in run");
      if (typeof answer.timeMs !== "number" || !Number.isFinite(answer.timeMs) || answer.timeMs < 0) throw new Error("Invalid answer time");
      const maxTime = mode.seconds > 0 ? mode.seconds * 1000 + 1500 : 600_000;
      if (answer.timeMs > maxTime) throw new Error("Answer time is outside the mode limit");
      const hintUsed = answer.hintUsed === true;
      if (hintUsed) hintsUsed += 1;
      const correct = answer.selectedId === answer.logoId;
      const timeLeft = mode.seconds > 0 ? Math.max(0, mode.seconds - answer.timeMs / 1000) : 0;
      const points = correct ? pointsForAnswer(timeLeft, mode.seconds, streak, hintUsed) : 0;
      streak = correct ? streak + 1 : 0;
      bestStreak = Math.max(bestStreak, streak);
      return {
        position,
        logoId: answer.logoId,
        selectedId: answer.selectedId,
        correct,
        timeMs: Math.round(answer.timeMs),
        points,
        hintUsed,
      };
    });

    if (new Set(verified.map((answer) => answer.logoId)).size !== verified.length) return Response.json({ ok: false, message: "A run cannot repeat a logo." }, { status: 400 });
    if (verified.length > mode.rounds) return Response.json({ ok: false, message: "Too many answers for this mode." }, { status: 400 });
    if (hintsUsed > mode.hints) return Response.json({ ok: false, message: "Too many hints for this mode." }, { status: 400 });
    const score = verified.reduce((sum, answer) => sum + answer.points, 0);
    const correct = verified.filter((answer) => answer.correct).length;
    const answerTime = verified.reduce((sum, answer) => sum + answer.timeMs, 0);
    const suppliedDuration = typeof body.durationMs === "number" && Number.isFinite(body.durationMs) ? body.durationMs : answerTime;
    const durationMs = Math.max(answerTime, Math.min(86_400_000, Math.round(suppliedDuration)));

    const saved = await db.transaction(async (tx) => {
      const [run] = await tx
        .insert(gameRuns)
        .values({ playerName, mode: modeId, score, correct, total: verified.length, bestStreak, durationMs })
        .returning({ id: gameRuns.id, createdAt: gameRuns.createdAt });
      await tx.insert(gameAnswers).values(verified.map((answer) => ({ ...answer, runId: run.id })));
      return run;
    });

    return Response.json({ ok: true, id: saved.id, score, correct, bestStreak, createdAt: saved.createdAt });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Score save failed";
    if (message.startsWith("Unknown") || message.startsWith("Invalid") || message.includes("outside")) {
      return Response.json({ ok: false, message }, { status: 400 });
    }
    console.error("Score save failed", error);
    return Response.json({ ok: false, message: "Your score is safe on this device, but the online board could not save it." }, { status: 503 });
  }
}
