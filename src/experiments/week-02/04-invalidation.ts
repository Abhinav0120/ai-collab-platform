/**
 * Week 2 · Thu — Cache invalidation
 *
 * Goal: show the stale-read bug, then fix it two ways.
 * Needs: your finished cached() helper from Wed.
 *
 * Run: npm run w2:4
 */
import { cached } from "../../lib/cache.js";
import { redis } from "../../lib/redis.js";

const KEY = "learn:name:1";
const db = new Map<number, string>([[1, "Old Name"]]); // pretend database

async function readName(ttlSeconds: number): Promise<string> {
  return cached(KEY, ttlSeconds, async () => db.get(1) ?? "missing");
}

async function reset(): Promise<void> {
  db.set(1, "Old Name");
  await redis.del(KEY);
}

async function staleReadBug(): Promise<void> {
  await reset();
  console.log("\nA) the bug");
  // TODO: log readName(60). Change the db to "New Name". Log readName(60) again.
  // PREDICT the second read: ____
}

async function fixByDelete(): Promise<void> {
  await reset();
  console.log("\nB) fix: delete the key when you write");
  // TODO: same steps, but redis.del(KEY) right after the db change.
  // Q: delete the key BEFORE or AFTER the db write? What goes wrong otherwise?
}

async function fixByShortTtl(): Promise<void> {
  await reset();
  console.log("\nC) fix: short TTL");
  // TODO: use readName(2). Change the db, read at once, wait 2.5s, read again.
  // Q: when is a few seconds of old data fine? When is it not?
}

async function main(): Promise<void> {
  try {
    await staleReadBug();
    await fixByDelete();
    await fixByShortTtl();
  } finally {
    await redis.del(KEY);
    await redis.quit();
  }
}

void main();
void readName; // TODO: delete this line once you use readName()
