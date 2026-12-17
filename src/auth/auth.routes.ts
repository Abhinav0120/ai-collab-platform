/**
 * Week 2 · Weekend — register, login, logout
 *
 * Try it (after writing it):
 *   curl -i -X POST localhost:3000/auth/register -H 'Content-Type: application/json' \
 *     -d '{"email":"a@test.com","password":"secret123"}'
 *   curl -i -c tmp/cookies.txt -X POST localhost:3000/auth/login \
 *     -H 'Content-Type: application/json' -d '{"email":"a@test.com","password":"secret123"}'
 *   curl -i -b tmp/cookies.txt localhost:3000/me                      # 200
 *   curl -i -b tmp/cookies.txt -X POST localhost:3000/auth/logout
 *   curl -i -b tmp/cookies.txt localhost:3000/me                      # 401, same cookie
 *
 * Use try/catch with next(err) in every async handler (see auth.middleware.ts).
 */
import { Router } from "express";

export const authRouter = Router();

authRouter.post("/register", (_req, res) => {
  // TODO 1: check that email and password are strings, password 8+ characters. Else 400.
  // TODO 2: email already used -> 409.
  // TODO 3: hash with bcrypt.hash(password, 10), then createUser.
  // TODO 4: 201 with id and email. Never send passwordHash back.
  res.status(501).json({ error: "TODO: register" });
});

authRouter.post("/login", (_req, res) => {
  // TODO 1: findUserByEmail, then bcrypt.compare.
  // TODO 2: wrong email OR wrong password -> the same 401 message.
  //         Q: why not say which one was wrong?
  // TODO 3: createSession, then res.cookie(SESSION_COOKIE, id, {
  //           httpOnly: true, sameSite: "lax", maxAge: <milliseconds>,
  //           secure: process.env.NODE_ENV === "production" }).
  res.status(501).json({ error: "TODO: login" });
});

authRouter.post("/logout", (_req, res) => {
  // TODO: destroySession, res.clearCookie(SESSION_COOKIE), then 204.
  res.status(501).json({ error: "TODO: logout" });
});
