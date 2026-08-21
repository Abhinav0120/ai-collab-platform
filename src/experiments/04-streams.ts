/**
 * Week 1 · Thu — Streams & backpressure
 *
 * Goal: MEASURE the memory difference between reading a large file all at once
 * (fs.readFile) vs streaming it (fs.createReadStream). This is why streams
 * matter for large uploads / file processing.
 *
 * Run: npm run exp:4
 */

import { createReadStream, promises as fs, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const TMP_DIR = path.resolve("tmp");
const BIG_FILE = path.join(TMP_DIR, "big.txt");

function heapMB(): string {
  return (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1) + " MB";
}

/** Create a ~200MB text file once (skipped if it already exists). */
async function ensureBigFile(): Promise<void> {
  await mkdir(TMP_DIR, { recursive: true });
  if (existsSync(BIG_FILE)) return;
  console.log("generating big.txt (~200MB), one time...");
  // TODO: write ~2,000,000 lines using a WRITE STREAM (not one giant string —
  //       that would itself blow up memory and defeat the point). Use
  //       createWriteStream + a loop that respects the return value of write().
  //       Hint: if write() returns false, await the 'drain' event before continuing.
}

/** Read the whole file into memory at once. Log heap before/after. */
async function readAllAtOnce(): Promise<void> {
  // TODO: log heapMB(), then `await fs.readFile(BIG_FILE)`, then log heapMB()
  //       and the buffer length. Watch heapUsed jump by ~200MB.
}

/** Stream the file, counting lines/bytes without holding it all in memory. */
async function readStreaming(): Promise<void> {
  // TODO: create a read stream, count bytes (or newlines) in the 'data' handler,
  //       resolve on 'end'. Log heapMB() during streaming — it should stay LOW
  //       compared to readAllAtOnce().
  return new Promise((resolve, reject) => {
    const stream = createReadStream(BIG_FILE);
    let bytes = 0;
    stream.on("data", (chunk) => {
      bytes += chunk.length;
      // TODO: optionally count newlines here
    });
    stream.on("end", () => {
      console.log(`streamed ${bytes} bytes, heap: ${heapMB()}`);
      resolve();
    });
    stream.on("error", reject);
  });
}

async function main(): Promise<void> {
  await ensureBigFile();
  console.log("baseline heap:", heapMB());
  await readAllAtOnce();
  await readStreaming();
  console.log("\nQ: how much lower was heap while streaming vs readFile? Why?");
}

void main();

export {};
