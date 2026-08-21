/**
 * Week 1 · Fri — Blocking the event loop, and the fix
 *
 * Goal: show that CPU-heavy SYNC work in a request handler freezes the whole
 * server (even /health hangs), then fix it by moving the work to a worker thread.
 * This is a classic interview answer — be able to demo AND explain it.
 *
 * Run: npm run exp:5
 * Then in two terminals:
 *   curl http://localhost:3001/health          # fast
 *   curl http://localhost:3001/block           # slow; while it runs...
 *   curl http://localhost:3001/health          # ...this HANGS until /block finishes
 *   curl http://localhost:3001/nonblock        # slow, but /health stays responsive
 */

import express from "express";
import { Worker } from "node:worker_threads";

const app = express();
const PORT = 3001;

app.get("/health", (_req, res) => res.json({ status: "ok", t: Date.now() }));

// --- Blocking route ---------------------------------------------------------
app.get("/block", (_req, res) => {
  // TODO: run a heavy SYNC computation on the main thread (e.g. sum a huge loop,
  //       or a naive fib(45)). Return the result. While this runs, /health hangs.
  res.json({ note: "TODO: heavy sync work here" });
});

// --- Non-blocking route (worker thread) -------------------------------------
app.get("/nonblock", (_req, res) => {
  // TODO: spawn a Worker that does the SAME heavy computation, and resolve the
  //       response from the worker's 'message' event. /health stays responsive.
  //
  // Two ways to create the worker:
  //   A) a separate worker file, or
  //   B) an inline worker via `new Worker(new URL(...), ...)`.
  // For tsx, the simplest is an inline worker using eval:
  //
  //   const worker = new Worker(
  //     `const { parentPort } = require('worker_threads');
  //      let s = 0; for (let i = 0; i < 5e9; i++) s += i;
  //      parentPort.postMessage(s);`,
  //     { eval: true },
  //   );
  //   worker.on("message", (result) => res.json({ result }));
  //   worker.on("error", (err) => res.status(500).json({ error: String(err) }));
  //
  // TODO: implement the above and confirm /health no longer hangs.
  res.json({ note: "TODO: same work, on a worker thread" });
});

app.listen(PORT, () => {
  console.log(`blocking-demo on http://localhost:${PORT}`);
  console.log("compare /block vs /nonblock while hammering /health");
});

export {};
