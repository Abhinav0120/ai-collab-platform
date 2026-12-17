/**
 * Week 2 · Weekend — sessions in Redis
 *
 * A session is a hash at "session:<id>" with a TTL. The browser only holds the id.
 */
import { redis } from "../lib/redis.js";

export const SESSION_COOKIE = "sid";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

export interface Session {
  userId: string;
  createdAt: string;
}

export const sessionKey = (id: string) => `session:${id}`;

/** Create a session and return its id. */
export async function createSession(_userId: string): Promise<string> {
  // TODO: id = randomUUID() from "node:crypto".
  // TODO: hset userId and createdAt, then expire(key, SESSION_TTL_SECONDS).
  // Q: what happens if the app crashes between hset and expire?
  //    (look up redis.multi(), which runs both together)
  void redis;
  throw new Error("TODO: createSession");
}

/** Return the session, or null if it is missing or expired. */
export async function getSession(_id: string): Promise<Session | null> {
  // TODO: hgetall. Careful: a missing key returns {} and not null.
  throw new Error("TODO: getSession");
}

/** Sliding expiration: an active user gets a fresh 7 days. */
export async function touchSession(_id: string): Promise<void> {
  // TODO: expire(key, SESSION_TTL_SECONDS)
  throw new Error("TODO: touchSession");
}

/** Logout. The session stops working immediately. */
export async function destroySession(_id: string): Promise<void> {
  // TODO: del
  throw new Error("TODO: destroySession");
}
