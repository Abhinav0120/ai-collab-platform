/**
 * Week 2 · Fri — Pub/Sub
 *
 * Goal: send messages between two connections, then prove that a message with no
 * subscriber is lost.
 *
 * Run: npm run w2:5
 *
 * Why two connections? In the older protocol (RESP2) a subscribed connection can
 * only run subscribe commands. ioredis 6 uses RESP3, which allows others too. Most
 * apps still keep a separate subscriber, so it works on both.
 */
import { Redis } from "ioredis";

const publisher = new Redis();
const subscriber = new Redis();
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function deliveredDemo(): Promise<void> {
  console.log("\nA) with a subscriber");
  // TODO: subscriber.on("message", (channel, message) => ...) and log both.
  // TODO: await subscriber.subscribe("learn:notifications").
  // TODO: publish 3 messages. publish() returns a number: log it.
  // Q: what does that number mean? ____
}

async function lostDemo(): Promise<void> {
  console.log("\nB) without a subscriber");
  // TODO: publish to "learn:nobody" and log the returned number.  predict: ____
  // TODO: THEN subscribe to "learn:nobody" and wait 500ms.
  // PREDICT: does the earlier message arrive? ____
  // Q: what would you use when losing a message is not OK? (hint: Redis Streams)
}

async function protocolDemo(): Promise<void> {
  console.log("\nC) optional: RESP2 vs RESP3");
  // TODO: create new Redis({ protocol: 2 }), subscribe, then try get("x") inside
  //       try/catch. Do the same with protocol: 3. Compare, then disconnect() both.
}

async function main(): Promise<void> {
  try {
    await deliveredDemo();
    await lostDemo();
    await protocolDemo();
    await sleep(200); // give the last messages time to arrive
  } finally {
    await subscriber.quit();
    await publisher.quit();
  }
}

void main();
