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
    setTimeout(() => {
        Promise.resolve().then(() => console.log("A-microtask"));
    }, 0);

    setTimeout(() => console.log("B-macrotask"), 0);

    Promise.resolve().then(() => console.log("C-microtask")).then(() => console.log("D-microtask"));

    process.nextTick(() => console.log("E-nextTick"));

console.log("script end");

export {};
