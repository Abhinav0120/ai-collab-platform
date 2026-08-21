# Week 1 Notes — Node.js Internals

> Write these in your OWN words. Teaching it back is the real test.

## 1. Call stack
- **Why does deep recursion throw `RangeError`?**
  Node runs JS on a single thread, and that thread has one call stack. Every
  function call pushes a frame onto the stack, and a frame is only popped when
  the function returns. Deep recursion with no base case keeps pushing frames
  without ever returning, so the stack keeps growing. The stack has a finite
  size, so once the frames exceed that limit V8 throws
  `RangeError: Maximum call stack size exceeded`.
  (Proved in `01-callstack.ts` — max depth reached ~10k–15k before the throw.)

- **Why does a long synchronous loop freeze the whole server?**
  There's one call stack on one thread. A long synchronous task keeps its frame
  sitting on the stack until it finishes. Queued callbacks — timers, incoming
  HTTP requests, promise callbacks — can only run when the stack is empty. While
  the blocking frame is there the stack never drains, so nothing else runs.
  In Part B, `setTimeout` was scheduled first but `"timer fired"` still printed
  AFTER `"loop done"`. Same reason a second HTTP request arriving mid-loop just
  hangs for the full 5s — it can't even start handling until the stack clears.

## 2. Event loop phases
- My predicted order for `02-phases.ts`:
- Actual order:
- What surprised me and WHY:

## 3. Micro vs macro tasks
- Why do all promise callbacks run before the next `setTimeout`?
- Where does `process.nextTick` sit relative to `Promise.then`?

## 4. Streams & backpressure
- Heap with `fs.readFile`: ___ MB
- Heap while streaming: ___ MB
- What is backpressure, and why does it matter for uploads/large data?

## 5. Blocking the loop
- What did `/health` do while `/block` ran?
- How did the worker-thread version fix it?

## Self-check (say these ALOUD before Week 2)
- [ ] Why is Node single-threaded but still good at I/O?
- [ ] Order of `nextTick` vs `Promise` vs `setTimeout` vs `setImmediate` — and why?
- [ ] What is backpressure and why do streams matter?
- [ ] How do you keep an HTTP server responsive during CPU-heavy work?
