import type { NextFunction, Request, Response } from "express";

// Lets TypeScript know that req.user can exist.
declare module "express-serve-static-core" {
  interface Request {
    user?: { id: string; email: string };
  }
}

/** Allow the request only if it has a valid session. */
export async function requireAuth(_req: Request, res: Response, _next: NextFunction) {
  // TODO 1: read the session id from req.cookies[SESSION_COOKIE].
  // TODO 2: getSession(id). No id or no session -> 401 and return.
  // TODO 3: findUserById(session.userId). No user -> 401 and return.
  // TODO 4: touchSession(id), set req.user = { id, email }, call next().
  //
  // Wrap it in try/catch and call next(err) on failure. Express 4 does not catch
  // errors from async functions, so without it one Redis error can crash the server.
  res.status(501).json({ error: "TODO: requireAuth" });
}
