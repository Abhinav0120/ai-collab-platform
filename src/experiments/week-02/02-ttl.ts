/**
 * Week 2 · Tue — TTL and expiry
 *
 * Goal: watch a key disappear, cancel an expiry, and find the plain-SET trap.
 * Write each prediction BEFORE you run.
 *
 * Run: npm run w2:2
 */
import { Redis } from "ioredis";

const r = new Redis();
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ttl() returns seconds left, or one of two special numbers: -1 and -2.
// TODO: work out what they mean from your output. -1 = ____  -2 = ____

async function expiryDemo(): Promise<void> {
  console.log("\nA) key expires");
  // TODO: set("learn:otp", "456789", "EX", 3) and log ttl.        predict: ____
  // TODO: await sleep(3500), then log get and ttl.                predict: ____
}

async function persistDemo(): Promise<void> {
  console.log("\nB) PERSIST cancels the expiry");
  // TODO: set "learn:draft" with "EX", 3, call persist, log ttl.  predict: ____
  // TODO: await sleep(3500), then log get.                        predict: ____
  // TODO: del the key, because now it would stay forever.
}

async function plainSetDemo(): Promise<void> {
  console.log("\nC) the trap: a plain SET on a key that has a TTL");
  // TODO: set "learn:trap" with "EX", 30. Then set it again WITHOUT "EX".
  // TODO: log ttl.                                                predict: ____
  // Q: how could this bug leave a login session alive forever?
  // TODO: del the key.
}

async function main(): Promise<void> {
  try {
    await expiryDemo();
    await persistDemo();
    await plainSetDemo();
  } finally {
    await r.quit();
  }
}

void main();
void sleep; // TODO: delete this line once you use sleep()
