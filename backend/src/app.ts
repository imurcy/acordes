import cors from "cors";
import express from "express";
import { chatRouter } from "./routes/chatRoutes.js";

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/chat", chatRouter);
  return app;
}

