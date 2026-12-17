/**
 * Week 1 · Tue — Event loop phases
 *
 * Goal: predict the print order BEFORE running, then run and explain any surprise.
 *
 * >>> WRITE YOUR PREDICTION HERE (order of the 6 logs) before you run: <<<
 *   1. start
 *   2. end
 *   3. nextTick
 *   4. promise
 *   5. timeout
 *   6. immediate
 *
 * Run: npm run exp:2
 * Then compare your prediction to reality and write WHY in notes/week-01.md.
 */

console.log("start");
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));
console.log("end");

// Hint to check yourself against (don't peek until after you've predicted):
//   sync logs run first, then ALL microtasks (nextTick before promises),
//   then macrotasks (timers/immediate). Was your prediction right?

export {};
