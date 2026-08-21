/**
 * Week 1 · Wed — Micro vs macro tasks
 *
 * Goal: prove that the ENTIRE microtask queue (promises, process.nextTick)
 * drains between each macrotask (setTimeout). Promises "cut in line" ahead of
 * the next timer.
 *
 * Run: npm run exp:3
 */

// TODO: build a sequence that makes the ordering undeniable. A good shape:
//   - setTimeout A  -> inside it, resolve a promise that logs "A-microtask"
//   - setTimeout B
//   - a top-level promise chain (.then -> .then) that logs microtasks
//   - a process.nextTick that logs "nextTick"
//
// Then in notes/week-01.md, answer:
//   * Why do BOTH promise .then callbacks run before setTimeout B?
//   * Where does process.nextTick sit relative to Promise.then?

console.log("script start");

// TODO: your timers + promise chains + nextTick here

console.log("script end");

export {};
