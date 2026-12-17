/**
 * Week 2 · Wed — Cache-aside
 *
 * Goal: make the second call much faster than the first.
 * The TODOs are in src/lib/cache.ts. This file only measures your helper.
 *
 * Run: npm run w2:3
 * Before you write it: all calls take ~300ms. After: only the first one does.
 */
import { cached } from "../../lib/cache.js";
import { redis } from "../../lib/redis.js";

const KEY = "learn:profile:1";
let dbCalls = 0;

/** Pretend database: slow on purpose. */
async function fetchProfileFromDb(id: number): Promise<{ id: number; name: string }> {
  dbCalls++;
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { id, name: "Asha" };
}

function getUserProfile(id: number) {
  return cached(`learn:profile:${id}`, 60, () => fetchProfileFromDb(id));
}

async function timed(label: string): Promise<void> {
  const start = performance.now();
  const profile = await getUserProfile(1);
  console.log(`${label}: ${(performance.now() - start).toFixed(1)} ms`, profile);
}

async function main(): Promise<void> {
  try {
    await redis.del(KEY); // start with an empty cache
    await timed("call 1 (miss)");
    await timed("call 2 (hit) ");
    await timed("call 3 (hit) ");
    console.log(`database was called ${dbCalls} time(s), goal is 1`);

    // TODO (after it works): del the key, then run 5 calls at the same time with
    //       Promise.all. How many times is the database called?  predict: ____
    //       This problem is called a "cache stampede".
  } finally {
    await redis.quit();
  }
}

void main();
