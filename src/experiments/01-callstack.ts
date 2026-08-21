/**
 * Week 1 · Mon — Call stack & the single thread
 *
 * Goal: prove two things you can then explain out loud:
 *   1. Deep recursion with no base case overflows the call stack.
 *   2. A long SYNCHRONOUS loop blocks EVERYTHING — even a timer scheduled first.
 *
 * Run: npm run exp:1
 */

// --- Part A: stack overflow -------------------------------------------------
// TODO: write a recursive function with NO base case and call it inside a
// try/catch. Log the error name/message so you SEE `RangeError: Maximum call
// stack size exceeded` instead of an ugly crash.
let maxdepth = 0;

function recurse(depth: number): number {
  maxdepth = Math.max(maxdepth, depth);
  // maxdepth = depth;
  // TODO: remove this early return to actually trigger the overflow,
  //       or keep a counter so you can log how deep it got before dying.
  return recurse(depth + 1);
}

function partA(): void {
  try {
    recurse(0);
  } catch (err) {
    // TODO: log (err as Error).name and .message
    console.error((err as Error).name, (err as Error).message, `max depth: ${maxdepth}`);
  }
}

// --- Part B: blocking the single thread -------------------------------------
// TODO:
//   1. Schedule a setTimeout(..., 0) that logs "timer fired".
//   2. Immediately run a while-loop that spins for ~3–5 seconds of REAL time
//      (compare Date.now()). Log "loop done".
//   3. Observe: "timer fired" prints AFTER "loop done", even though the timer
//      was scheduled first. That's the event loop being blocked.
function partB(): void {
  // TODO
  setTimeout(() => {
    console.log("timer fired");
  });
  const start = Date.now();
  while (Date.now() - start < 5000) {
    // spin
  }
  console.log("loop done");
}

// Run one at a time while learning — comment the other out.
partA();
// partB();

export {};
