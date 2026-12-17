# Week 2 Notes — Redis

> Write these in your OWN words. Teaching it back is the real test.

## 1. Data types
| Type | Real feature I would use it for | Why this type |
|---|---|---|
| String | | |
| Hash | | |
| List | | |
| Set | | |
| Sorted set | | |

- What did `smembers` return after I added the same user twice?
- I saved a number in a hash. What type came back?

## 2. TTL & expiry
- What do `ttl` results `-1` and `-2` mean?
- `EXPIRE` vs `SET ... EX` vs `PERSIST`:
- What happens to the TTL after a plain `SET`? Why is that dangerous?

## 3. Cache-aside
- Miss: ___ ms
- Hit: ___ ms
- The steps in order:
- Five calls at the same time on an empty cache: the database was called ___ times. Why?

## 4. Cache invalidation
- What was the stale-read bug?
- Delete on write vs short TTL: when would I use each?
- Delete the key before or after the database write? Why?

## 5. Pub/Sub
- What does the number returned by `publish` mean?
- What happened to the message with no subscriber?
- Pub/Sub vs Redis Streams:

## 6. Sessions (weekend project)
- Why keep sessions in Redis and not only in a JWT?
- What happened to `/me` after logout with the same cookie?
- What is sliding expiration?

## Self-check (say these ALOUD before Week 3)
Tick a box only after saying the answer aloud without looking.

- [ ] Why is Redis single-threaded and still extremely fast?
- [ ] Cache-aside vs write-through: when do you invalidate, and when do you let the TTL expire?
- [ ] Why store sessions in Redis instead of a self-contained JWT? What does it buy you at logout?
- [ ] Why does Redis pub/sub lose messages, and what would you use if you can't afford to?
