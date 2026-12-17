/**
 * Week 1 · Fri — Blocking the event loop, and the fix
 *
 * Goal: show that CPU-heavy SYNC work in a request handler freezes the whole
 * server (even /health hangs), then fix it by moving the work to a worker thread.
 * This is a classic interview answer — be able to demo AND explain it.
 *
 * Run: npm run exp:5
 * Then in a second terminal:
 *   curl localhost:3001/health            # instant
 *   curl localhost:3001/block &           # heavy work on the main thread...
 *   curl localhost:3001/health            # ...so this HANGS until /block finishes
 *   wait
 *   curl localhost:3001/nonblock &        # same work, on a worker thread...
 *   curl localhost:3001/health            # ...and this answers instantly
 *   wait
 *
 * Tip: `time curl localhost:3001/health` shows the delay as a number.
 */

import express from "express";
import { Worker } from "node:worker_threads";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
const ITERATIONS = 3_000_000_000; // ~3-5s of pure CPU on a typical laptop

/**
 * The heavy work. Plain CPU, no I/O, nothing to await: the only way to make
 * this not block is to run it on another thread. Kept as a standalone function
 * so BOTH routes run exactly the same code.
 */
function heavySum(n: number): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += i;
  return s;
}

app.get("/health", (_req, res) => res.json({ status: "ok", t: Date.now() }));

// --- Blocking route ---------------------------------------------------------
// heavySum() runs on the main thread. JS has no preemption: while this loop is
// on the call stack the event loop cannot advance, so no other request is
// accepted, parsed, or answered. Every client waits, including /health.
app.get("/block", (_req, res) => {
  const start = Date.now();
  const result = heavySum(ITERATIONS);
  res.json({ route: "block", result, ms: Date.now() - start });
});

// --- Non-blocking route (worker thread) -------------------------------------
// The same heavySum() runs on a separate thread with its own V8 isolate and
// its own event loop. The main thread does nothing but wait for a 'message',
// which is ordinary async I/O, so the event loop keeps serving /health.
//
// The worker script is built from heavySum.toString() so the computation is
// guaranteed identical. { eval: true } means "the string IS the script".
app.get("/nonblock", (_req, res) => {
  const start = Date.now();

  const script = `
    const { parentPort, workerData } = require("node:worker_threads");
    ${heavySum.toString()}
    parentPort.postMessage(heavySum(workerData.n));
  `;

  console.log("script:", script);

  const worker = new Worker(script, { eval: true, workerData: { n: ITERATIONS } });

  worker.once("message", (result: number) => {
    res.json({ route: "nonblock", result, ms: Date.now() - start });
  });
  worker.once("error", (err) => {
    res.status(500).json({ error: String(err) });
  });
  worker.once("exit", (code) => {
    if (code !== 0 && !res.headersSent) {
      res.status(500).json({ error: `worker exited with code ${code}` });
    }
  });
});

app.listen(PORT, () => {
  console.log(`blocking-demo on http://localhost:${PORT}`);
  console.log("compare /block vs /nonblock while hammering /health");
});

export {};
