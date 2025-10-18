# Grapplr (Expo + Expo Router)

A starter for your Jiu Jitsu social and training tracker app inspired by your VibeCode designs.

## Run locally

1. Install Node 18+ and `npm i -g expo-cli` (optional).
2. Install deps:

```bash
npm install
```

3. Start Expo:

```bash
npm run start
```

Open on iOS/Android with Expo Go.

## Structure

- `app/_layout.tsx` bottom tab navigation.
- `app/index.tsx` Dashboard.
- `app/library.tsx` Technique Library.
- `app/community.tsx` Community feed.
- `app/leaderboard.tsx` Leaderboard.
- `app/profile.tsx` Profile (same as dashboard for now).
- `app/log-session.tsx` Simple logging form.
- `components/*` Reusable UI blocks.
- `data/mock.ts` Mock seed data.

## Next steps

- Hook up storage (Expo SQLite or Supabase) for sessions and users.
- Add geo + matchmaking (Expo Location + backend).
- Add subscriptions (Stripe + RevenueCat).
- Prototype AI analysis pipeline (MediaPipe/MoveNet + serverless LLM prompt).
