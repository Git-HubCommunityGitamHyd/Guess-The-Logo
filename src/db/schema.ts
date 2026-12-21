import { boolean, index, integer, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const gameRuns = pgTable(
  "game_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    playerName: varchar("player_name", { length: 24 }).notNull(),
    mode: varchar("mode", { length: 16 }).notNull(),
    score: integer("score").notNull(),
    correct: integer("correct").notNull(),
    total: integer("total").notNull(),
    bestStreak: integer("best_streak").notNull(),
    durationMs: integer("duration_ms").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("game_runs_score_idx").on(table.score), index("game_runs_created_idx").on(table.createdAt)],
);

export const gameAnswers = pgTable(
  "game_answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    runId: uuid("run_id").notNull().references(() => gameRuns.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    logoId: varchar("logo_id", { length: 40 }).notNull(),
    selectedId: varchar("selected_id", { length: 40 }),
    correct: boolean("correct").notNull(),
    timeMs: integer("time_ms").notNull(),
    points: integer("points").notNull(),
    hintUsed: boolean("hint_used").notNull(),
  },
  (table) => [index("game_answers_run_idx").on(table.runId)],
);

export type GameRunRow = typeof gameRuns.$inferSelect;
