import "dotenv/config";
import express from "express";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());

// The one endpoint for Week 1. You'll grow this into auth, chat, AI, etc.
app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.listen(PORT, () => {
  console.log(`ai-collab-platform listening on http://localhost:${PORT}`);
  console.log(`  try: curl http://localhost:${PORT}/health`);
});
