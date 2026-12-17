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
- **My predicted order for `02-phases.ts`:**
  `start → end → nextTick → promise → timeout → immediate`

- **Actual order (`npm run exp:2`, Node v20.19.0):**
  `start → end → promise → nextTick → immediate → timeout`

- **What surprised me and WHY:**
  Two things were different, and they have two separate causes.

  **Surprise 1 — `promise` printed before `nextTick`.**
  My prediction is the CommonJS order. This project has `"type": "module"` in
  `package.json` and the file ends with `export {}`, so Node loads it as an
  ES module.
  - CommonJS runs the file as plain synchronous code. When it finishes, Node
    drains the nextTick queue first, then the promise queue.
  - An ES module is loaded asynchronously. Node evaluates the file from inside
    a promise job, so my top-level code is already running in the middle of
    V8's microtask drain.
  - My `.then` callback joins the queue V8 is already draining. V8 does not
    return control to Node until that queue is empty, so `promise` prints.
  - Only then does Node check the nextTick queue, so `nextTick` prints second.

  This is the loop in `processTicksAndRejections()`:

  ```js
  do {
    while ((tock = queue.shift()) !== null) { /* run nextTick callbacks */ }
    runMicrotasks();   // V8 drains its WHOLE promise queue here
  } while (!queue.isEmpty() || processPromiseRejections());
  ```

  **Corrected rule:** nextTick beats promises only when Node gets control back
  between them. Inside a running promise job, newly queued promises run first.

  **Surprise 2 — `immediate` printed before `timeout`.**
  - In an ES module my code runs after the loop has already started, from a
    callback tied to loading the file. The check phase comes right after poll,
    so `setImmediate` runs first. The timer waits for the next iteration.
  - In CommonJS this pair is a race. It depends on whether 1 ms of startup has
    elapsed by the time the loop reaches the timers phase.

  **Proof — same six lines run both ways:**

  | Run as | Microtask order | Timer order over 5 runs |
  |---|---|---|
  | CommonJS (`.cjs`) | nextTick, promise | mixed, both orders appeared |
  | ES module (`.mjs`) | promise, nextTick | immediate then timeout, every time |

  **To get my predicted order back:** wrap the four scheduling calls in a
  `setTimeout` callback. That callback runs from the timers phase, not from a
  promise job, so nextTick wins again.

## 3. Micro vs macro tasks
- **My predicted order for `03-tasks.ts`:**
  `E-nextTick → C-microtask → D-microtask → A-microtask → B-macrotask`

- **Actual order (`npm run exp:3`, Node v20.19.0):**
  `C-microtask → D-microtask → E-nextTick → A-microtask → B-macrotask`

  I got the main point right: `A-microtask` printed before `B-macrotask`.
  Only `E-nextTick` was in a different place.

- **Why do all promise callbacks run before the next `setTimeout`?**
  After every macrotask, Node drains the microtask queue completely before it
  runs the next macrotask. Timer A's callback queued a promise, so that promise
  ran before timer B even though both timers were due at the same time.
  The drain also includes entries added DURING the drain. `C` finishing is what
  queued `D`, and `D` still ran before any timer. The queue must be truly empty
  before the loop moves on.

- **Where does `process.nextTick` sit relative to `Promise.then`?**
  nextTick has its own queue, separate from the promise queue. Whenever Node is
  in control, it drains the nextTick queue first, then lets V8 drain promises.
  The exception is when the code is already running inside a promise job. Then
  V8 finishes its whole promise queue before Node can touch the nextTick queue.

- **Why `E-nextTick` came third in my run:**
  This file is an ES module, so the top-level code runs inside a promise job.
  1. My code queues `C` on the promise queue and `E` on the nextTick queue.
  2. My code finishes. V8 is still in control, so `C` runs.
  3. `C` finishing queues `D` on the same queue. V8 drains it too, so `D` runs.
  4. The promise queue is empty. V8 hands control back to Node.
  5. Node drains the nextTick queue, so `E` runs.

  `D` did not even exist when `E` was queued, and it still ran first.

- **Proof — added one `process.nextTick` inside timer A, ran both ways:**

  | Position | ES module | CommonJS |
  |---|---|---|
  | Top level | C, D, then E-nextTick | E-nextTick, then C, D |
  | Inside timer A | A-nextTick, then A-microtask | A-nextTick, then A-microtask |

  Inside the timer callback nextTick wins in both. A timer callback is started
  by Node, not by a promise job. My prediction was the CommonJS order.

- **One-line version to say aloud:**
  Sync code first, then microtasks until empty, then one macrotask, then
  microtasks until empty again. nextTick goes before promises unless I am
  already inside a promise job.

## 4. Streams & backpressure
- **Memory reading a 183 MB file (`npm run exp:4`, Node v26.10.0):**

  | | heap | arrayBuffers | rss |
  |---|---|---|---|
  | Baseline | 8.1 MB | 0.2 MB | 59.4 MB |
  | While streaming | 7.8 MB | 31.5 MB | 129.4 MB (peak) |
  | After `fs.readFile` | 7.1 MB | 183.2 MB | 274.8 MB |

- **Why did the heap not change?**
  `heapUsed` counts only V8 objects: strings, arrays, closures. File data comes
  back as a Buffer, and a Buffer's bytes live outside the V8 heap. They are
  counted in `arrayBuffers`. If I had looked only at heap, I would have thought
  both ways cost the same.

- **Why does `readFile` need 183 MB?**
  It gives me the whole file as one Buffer, so memory grows with file size. A
  2 GB upload needs 2 GB, and ten users at once need ten times that.

- **Why does streaming stay around 31 MB?**
  The stream read the file as 2930 chunks of 64 KB. I count the lines in a chunk
  and drop it before the next one. It is 31 MB and not 64 KB because dropped
  chunks stay in memory until the garbage collector runs. The important part is
  that it stays flat: 31.1 MB at chunk 1000 and 31.5 MB at chunk 2000.

- **What is backpressure, and why does it matter for uploads/large data?**
  Backpressure is the slow side telling the fast side to wait. My loop makes
  lines faster than the disk can save them. The extra lines queue in memory.
  When the queue reaches the limit (`highWaterMark`), `write()` returns `false`.
  I should stop, wait for the `drain` event, then continue.

  **Proof — wrote the same 183 MB file both ways:**

  | | Pauses | Most data queued | Peak rss |
  |---|---|---|---|
  | Wait for `drain` | 2928 | 0.1 MB | 114 MB |
  | Ignore the `false` | 0 | 183.1 MB | 643 MB |

  Both took about 1.3 s, so waiting cost no speed. Ignoring it put the whole
  file in memory, which is the same problem as `readFile`. With large uploads
  that can crash the server. `pipeline()` handles the waiting for me.

- **One-line version to say aloud:**
  A stream keeps memory flat because it holds one small piece at a time, and
  backpressure keeps it flat when the writer is slower than the reader.

## 5. Blocking the loop
- **Measured (`npm run exp:5`, Node v26.10.0, two runs):**

  | Request | Run 1 | Run 2 |
  |---|---|---|
  | `/health` when idle | 2 ms | 3 ms |
  | `/health` during `/block` | 3292 ms | 2310 ms |
  | `/health` during `/nonblock` | 1-2 ms | 1-2 ms |
  | `/block` itself | 3592 ms | 2609 ms |
  | `/nonblock` itself | 3782 ms | 3664 ms |

- **What did `/health` do while `/block` ran?**
  It hung until `/block` finished. I sent it 0.3 s after `/block` started, and
  it waited almost exactly the time that was left (3592 - 300 = 3292 ms).
  `/health` has no slow code. `heavySum` was on the call stack of the only JS
  thread, so the event loop could not move to the next request. One slow
  request froze the server for every user.

- **How did the worker-thread version fix it?**
  `/nonblock` runs the same `heavySum` in a `Worker`. A worker is a separate
  thread with its own call stack and its own event loop. The main thread only
  starts it and waits for a `message` event, so its stack is empty and it keeps
  answering `/health`.

- **The worker does not make the work faster.**
  `/nonblock` took as long as `/block` or longer. It fixes the waiting for
  everyone else, not the time of the heavy request. It does help when two heavy
  requests arrive together, because each worker can use its own CPU core:

  | Two requests at once | Total time |
  |---|---|
  | `/block` | 4878 ms (one after the other) |
  | `/nonblock` | 3629 ms (side by side) |

- **Would `async` / `await` fix `/block`?**
  No. `await` helps when I am waiting for something outside JS, like a database
  or a file. `heavySum` is not waiting, it is using the CPU, so it would still
  block the same thread.

- **In a real app:** starting a new worker for every request is costly, and many
  requests would start too many threads. Use a worker pool (for example
  `piscina`) or send the job to a queue.

- **One-line version to say aloud:**
  Node handles waiting very well but CPU work badly, so I keep heavy CPU work
  off the main thread with a worker or a queue.

## Self-check (say these ALOUD before Week 2)
Tick a box only after saying the answer aloud without looking.

- [ ] **Why is Node single-threaded but still good at I/O?**
  Node runs my JavaScript on one thread, but that thread does not wait for slow
  things. When I read a file, query a database or call an API, Node hands the
  waiting to the operating system or to background threads and moves on to other
  requests. When the result is ready, my callback runs. Most web servers spend
  their time waiting, so one thread can serve thousands of users.
  Example: one waiter takes orders from many tables while the kitchen cooks.

- [ ] **Order of `nextTick` vs `Promise` vs `setTimeout` vs `setImmediate` — and why?**
  1. Normal (sync) code
  2. `process.nextTick`
  3. `Promise.then`
  4. `setTimeout` and `setImmediate`

  Sync code must finish first. Then Node runs the small urgent jobs (nextTick,
  then promises) until none are left. Only then does the event loop move on to
  timers and immediates. Two details:
  - From a main script, `setTimeout(0)` and `setImmediate` can come in either
    order. Inside a file or network callback, `setImmediate` always comes first.
  - At the top level of an ES module, promises run before `nextTick` (section 2).

- [ ] **What is backpressure and why do streams matter?**
  Streams handle data in small pieces instead of loading it all at once, so
  memory stays low even for huge files. Backpressure is the slow side telling
  the fast side to wait. Without it, extra data piles up in memory and can crash
  the server.
  Example: pouring water into a funnel faster than it drains makes it overflow,
  so I pause.
  My numbers: a 183 MB file used 183 MB of buffer memory with `readFile`, but
  only about 31 MB with a stream.

- [ ] **How do you keep an HTTP server responsive during CPU-heavy work?**
  Keep the heavy work off the main thread. Use a worker thread (a worker pool in
  real apps), or send the job to a queue that another process handles.
  `async`/`await` alone does not help, because the CPU is busy, not waiting.
  My numbers: `/health` took about 3 seconds during `/block`, but only 1-2 ms
  during `/nonblock`.
