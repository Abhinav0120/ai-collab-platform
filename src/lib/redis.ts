/**
 * The one Redis connection shared by the whole app.
 * One connection is enough: Redis commands are short and ioredis pipelines them.
 */
import { Redis } from "ioredis";

export const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");

// Without this listener, a Redis outage prints noisy "unhandled error" messages.
redis.on("error", (err: Error) => console.error("redis error:", err.message));
