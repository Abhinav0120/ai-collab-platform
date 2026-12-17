# AI Collaboration Platform

Master project for the [20-week Node/TS AI engineer roadmap](../ROADMAP.md). Grown one feature per week — by the end it's a real-time collaborative workspace with AI chat, document Q&A (RAG), and agent tools, deployed on AWS with CI/CD.

## Stack
TypeScript · Node · Express · (later: Redis, WebSockets/Socket.IO, BullMQ, PostgreSQL/pgvector, Vercel AI SDK + Claude, Docker, AWS)

## Setup
```bash
npm install
cp .env.example .env
npm run dev          # starts the server with hot reload
curl http://localhost:3000/health
```

## Week 1 — Node.js internals
Runnable experiments live in `src/experiments/`. Each is a stub with TODOs — the point is to write the logic yourself.

```bash
npm run exp:1   # call stack: recursion overflow + blocking loop
npm run exp:2   # event loop phases: predict the print order
npm run exp:3   # micro vs macro tasks
npm run exp:4   # streams: memory diff (readFile vs stream)
npm run exp:5   # blocking the loop + worker-thread fix
```

Write your learnings in [`notes/week-01.md`](notes/week-01.md).

## Week 2 — Redis
Experiments live in `src/experiments/week-02/`. Needs Redis on `localhost:6379`.

```bash
npm run w2:1   # data types: string, hash, list, set
npm run w2:2   # TTL and expiry
npm run w2:3   # cache-aside helper: miss vs hit
npm run w2:4   # stale-read bug and two fixes
npm run w2:5   # pub/sub and lost messages
```

Project feature: auth with Redis sessions in `src/auth/`. Notes: [`notes/week-02.md`](notes/week-02.md).

## Scripts
| Script | What |
|---|---|
| `npm run dev` | Dev server (hot reload via tsx) |
| `npm run build` | Compile TS → `dist/` |
| `npm start` | Run compiled server |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm run exp:1..5` | Run a Week-1 experiment |
| `npm run w2:1..5` | Run a Week-2 experiment |

## Progress
Tracked in [../PROGRESS.md](../PROGRESS.md) and the visual [../roadmap.html](../roadmap.html).
