# Guess What’s Missing

A fast stall-ready logo game for GitHub Community GITAM Hyderabad. Players identify real brand marks with three substantial, individually authored regions removed, earn speed and streak bonuses, unlock badges, and submit ranked runs to a campus leaderboard.

## Run locally

```bash
npm install
cp .env.example .env
# Paste a PostgreSQL connection string into .env
npx drizzle-kit push
npm run dev
```

## Connect Neon

1. Create a Neon project and open **Connect**.
2. Copy the **pooled** connection string.
3. Set it as `DATABASE_URL` in `.env` and in your deployment host’s environment variables. Do not use a `NEXT_PUBLIC_` prefix.
4. Run `npx drizzle-kit push` once to create `game_runs` and `game_answers`.
5. Deploy normally. No Supabase keys, browser database client, storage bucket, or image host is needed.

The database module automatically enables SSL for `neon.tech` hosts. A plain local PostgreSQL URL remains supported for development. All score reads and writes happen in server route handlers; database credentials never enter the browser bundle.

## Game rules

- **Stall Run:** 8 logos, 20 seconds each, 3 lives, 2 hints; ranked.
- **Practice:** 8 logos, no timer, unlimited lives and hints; unranked.
- **Blitz:** 10 logos, 10 seconds each, 1 life, 1 hint; ranked.
- Correct answers earn 100 base points, up to 100 speed points, and 25 points per existing streak step (capped at 125). A 50/50 hint subtracts 50 points from that answer.
- Keys **1–4** answer, **H** uses a hint, and **Enter/Space** advances after a reveal.

The server validates each submitted answer and recalculates points before storing the run. If the online board is unavailable, the game remains playable and recent results stay in local browser storage.

## Performance

All 26 puzzle marks are vector paths bundled with the app and rendered as inline SVG. A deterministic distortion engine combines three authored masks with ten sine-displaced, rotated, scaled and sheared slices, one-octave fractal-noise displacement, grayscale ghost offsets, eight decoy strokes and dense dither erosion. The complete interface and every logo surface are monochrome. Effects are static and answer reveals bypass them. There are zero puzzle-image network requests, no canvas/FFT processing, no remote image optimization latency, and no cumulative layout shift from logo loading. Score APIs are server-only and the home page does not block rendering on a database query.

Brand marks belong to their respective owners. Vector data comes from Simple Icons; the cut-out masks and game content are authored for this educational campus project.
