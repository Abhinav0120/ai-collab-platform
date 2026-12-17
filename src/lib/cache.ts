/**
 * Reusable cache-aside helper. You write this on Wed (03-cache-aside.ts) and
 * keep using it for the rest of the project.
 */
import { redis } from "./redis.js";

/**
 * Return the cached value for `key`. If it is missing, call `fetcher`, store the
 * result for `ttlSeconds`, and return it.
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  // TODO 1: read `key` from redis. get() returns a string, or null on a miss.
  // TODO 2: hit  -> JSON.parse it and return it. Do not call fetcher.
  // TODO 3: miss -> call fetcher, save JSON.stringify(value) with
  //                 redis.set(key, text, "EX", ttlSeconds), return the value.
  void redis;
  void ttlSeconds;
  void key;
  return fetcher(); // no caching yet, so every call is slow
}
