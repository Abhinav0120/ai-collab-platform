import "dotenv/config";
import cookieParser from "cookie-parser";
import express from "express";
import { requireAuth } from "./auth/auth.middleware.js";
import { authRouter } from "./auth/auth.routes.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use(cookieParser());

// The one endpoint for Week 1. You'll grow this into auth, chat, AI, etc.
app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Week 2: auth with Redis sessions
app.use("/auth", authRouter);
app.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.listen(PORT, () => {
  console.log(`ai-collab-platform listening on http://localhost:${PORT}`);
  console.log(`  try: curl http://localhost:${PORT}/health`);
});
