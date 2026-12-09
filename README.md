# CHEMVERSE

Premium AI-powered interactive chemistry education platform. React + Vite + Three.js + GSAP + Framer Motion on the frontend; Express + MongoDB + JWT on the backend.

## Run

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173 · Backend: http://localhost:5000 · Health: http://localhost:5000/health

## Configuration

Copy `server/.env.example` to `server/.env`:

- `MONGODB_URI` — MongoDB Atlas URI. If empty, a persistent local MongoDB is used (`server/.data/db`).
- `GEMINI_API_KEY` — required for ChemTutor, homework image analysis and AI quiz generation. Without it, AI endpoints return a clear `503 AI_KEY_MISSING` (never fake answers).
- `SMTP_USER` / `SMTP_PASS` — real email verification codes. Without them, codes are printed to the backend console and returned in dev responses.
- `SMS_PROVIDER=twilio` with `TWILIO_*` — real phone OTP. Default `console` prints codes locally.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — admin bootstrap account.

## Features

Landing page with animated 3D molecule, floating particles, animated counters and New Year editorial styling (forest green, gold, ivory). Email + phone registration with verification codes, JWT access/refresh tokens, protected routes, profile. Ten chemistry courses with topics, simple + detailed explanations, formulas, examples and 3D model data. Interactive 3D lab with rotatable atoms/molecules and clickable periodic table. AI tutor with chat and homework image analysis. Quizzes (manual + AI generated), timer, instant feedback, results. XP, levels, streaks, achievements, leaderboard. Protected admin panel for courses, topics, quizzes, users and analytics.

## Deploy to Vercel

`vercel.json` and `api/index.mjs` are included. Vite client → static site, Express app → serverless function.

```bash
vercel login          # required
vercel deploy --prod
```

Set in the Vercel project (the local mongod fallback is unavailable there):
`MONGODB_URI` (Atlas), `JWT_SECRET`, `GEMINI_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, plus optional `SMTP_*` and `TWILIO_*`.

> Temporary deployments without login are not available with the installed Vercel CLI.

## Tests

```bash
npm test
npm run test:e2e
```
