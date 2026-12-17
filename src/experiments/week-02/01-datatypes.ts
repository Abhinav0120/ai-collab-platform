/**
 * Week 2 · Mon — Redis data types
 *
 * Goal: use a string, hash, list and set, and know which real feature each suits.
 *
 * Run: npm run w2:1
 *
 * Every key starts with "learn:" so it cannot clash with other projects that use
 * this Redis. Never run FLUSHALL here: it deletes everyone's data.
 */
import { Redis } from "ioredis";

const r = new Redis();

// String -> real feature: cached API response. (Done for you as the example.)
async function stringDemo(): Promise<void> {
  await r.set("learn:greeting", "hello");
  console.log("string:", await r.get("learn:greeting"));
}

// Hash -> real feature: TODO
async function hashDemo(): Promise<void> {
  // TODO: hset("learn:user:1", { name, role, age }), then hgetall and log it.
  // Q: you saved age as a number. What type comes back?
  console.log("hash: TODO");
}

// List -> real feature: TODO
async function listDemo(): Promise<void> {
  // TODO: del("learn:messages") first, or the list grows on every run.
  // TODO: lpush 3 messages one by one, then lrange(key, 0, -1) and log them.
  // Q: which message comes first, and why is that useful for a chat screen?
  // TODO: keep only the latest 2 with ltrim(key, 0, 1), then log again.
  console.log("list: TODO");
}

// Set -> real feature: TODO
async function setDemo(): Promise<void> {
  // TODO: sadd("learn:online", "user-1") TWICE, then add "user-2".
  //       Log what each sadd returns.
  // PREDICT before running: what does smembers return? ____
  console.log("set: TODO");
}

async function main(): Promise<void> {
  try {
    await stringDemo();
    await hashDemo();
    await listDemo();
    await setDemo();
  } finally {
    await r.quit(); // without this the open connection keeps the script running
  }
}

void main();
