/**
 * Week 1 · Thu — Streams & backpressure
 *
 * Goal: MEASURE the memory difference between reading a large file all at once
 * (fs.readFile) vs streaming it (fs.createReadStream). This is why streams
 * matter for large uploads / file processing.
 *
 * Run: npm run exp:4
 */

import { createReadStream, createWriteStream, promises as fs, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { once } from "node:events";
import path from "node:path";

const TMP_DIR = path.resolve("tmp");
const BIG_FILE = path.join(TMP_DIR, "big.txt");
const LINE_COUNT = 2_000_000;

function mb(bytes: number): string {
  return (bytes / 1024 / 1024).toFixed(1).padStart(6) + " MB";
}

/**
 * One line of memory stats. Three numbers matter here:
 *   heap         — V8 objects (strings, arrays, closures). Buffers are NOT here.
 *   arrayBuffers — memory backing Buffers/ArrayBuffers. A readFile Buffer lands here.
 *   rss          — everything the OS has given the process. The honest total.
 */
function mem(label: string): void {
  const m = process.memoryUsage();
  console.log(
    `${label.padEnd(28)} heap ${mb(m.heapUsed)} | arrayBuffers ${mb(m.arrayBuffers)} | rss ${mb(m.rss)}`,
  );
}

/** Create a ~200MB text file once (skipped if it already exists). */
async function ensureBigFile(): Promise<void> {
  await mkdir(TMP_DIR, { recursive: true });
  if (existsSync(BIG_FILE)) return;
  console.log("generating big.txt (~200MB), one time...");

  const out = createWriteStream(BIG_FILE);
  let pauses = 0;

  for (let i = 0; i < LINE_COUNT; i++) {
    const line = `line ${String(i).padStart(7, "0")}: ${"lorem ipsum dolor sit amet ".repeat(3)}\n`;

    // write() returns false once the stream's internal buffer is past its
    // highWaterMark (16 KB by default). That is BACKPRESSURE: the disk is
    // slower than this loop, so we stop and wait for 'drain' before writing more.
    // Ignoring the false would buffer the whole 200MB in memory.
    if (!out.write(line)) {
      pauses++;
      await once(out, "drain");
    }
  }

  out.end(); // no more data coming
  await once(out, "finish"); // everything flushed to disk
  console.log(`wrote ${LINE_COUNT} lines, paused for 'drain' ${pauses} times`);
}

/** Read the whole file into memory at once. Log memory before/after. */
async function readAllAtOnce(): Promise<void> {
  mem("before readFile");
  const buf = await fs.readFile(BIG_FILE);
  mem("after readFile");
  console.log(`  buffer holds ${mb(buf.length)} — the entire file is in memory at once\n`);
}

/** Stream the file, counting lines/bytes without holding it all in memory. */
async function readStreaming(): Promise<void> {
  mem("before stream");
  return new Promise((resolve, reject) => {
    const stream = createReadStream(BIG_FILE); // 64 KB chunks by default
    let bytes = 0;
    let lines = 0;
    let chunks = 0;
    let peakRss = 0;

    stream.on("data", (chunk) => {
      const buf = chunk as Buffer;
      bytes += buf.length;
      chunks++;

      // Count newlines (byte 10) in this chunk without converting to a string.
      let pos = buf.indexOf(10);
      while (pos !== -1) {
        lines++;
        pos = buf.indexOf(10, pos + 1);
      }

      // Sample memory every 1000 chunks. It should stay flat: each chunk is
      // processed and dropped before the next one arrives.
      if (chunks % 1000 === 0) mem(`  during stream (chunk ${chunks})`);
      peakRss = Math.max(peakRss, process.memoryUsage().rss);
    });

    stream.on("end", () => {
      mem("after stream");
      console.log(
        `  streamed ${mb(bytes)} in ${chunks} chunks (${stream.readableHighWaterMark / 1024} KB each), ` +
          `${lines} lines, peak rss ${mb(peakRss)}\n`,
      );
      resolve();
    });

    stream.on("error", reject);
  });
}

async function main(): Promise<void> {
  await ensureBigFile();
  mem("baseline");
  console.log();

  // Streaming runs FIRST so the 200MB readFile buffer (which may not be
  // garbage-collected yet) cannot inflate the streaming numbers.
  await readStreaming();
  await readAllAtOnce();

  console.log("Q: how much lower was memory while streaming vs readFile? Why?");
}

void main();

export {};
