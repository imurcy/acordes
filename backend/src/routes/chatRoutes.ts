import { Router } from "express";
import { z } from "zod";
import type { ChatChordRequest, ChatChordResponse, ChordVoicingGroup } from "@acordes/shared";
import { composeAssistantText, interpretChordRequest } from "../services/aiInterpreter.js";
import { getVoicingsForQuery } from "../services/chordService.js";

const requestSchema = z.object({
  message: z.string().min(1),
  history: z
    .array(
      z.object({
        role: z.union([z.literal("user"), z.literal("assistant")]),
        content: z.string()
      })
    )
    .optional()
});

export const chatRouter = Router();

chatRouter.post("/chords", async (req, res) => {
  const parsed = requestSchema.safeParse(req.body as ChatChordRequest);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request payload." });
    return;
  }

  const { message, history = [] } = parsed.data;
  const interpreted = await interpretChordRequest(message, history);
  const results: ChordVoicingGroup[] = [];
  const unresolved: string[] = [...interpreted.unsupported];

  for (const query of interpreted.queries) {
    const voicings = getVoicingsForQuery(query);
    if (voicings.length === 0) {
      unresolved.push(`${query.root} ${query.quality}`);
      continue;
    }
    results.push({ query, voicings });
  }

  const totalVoicings = results.reduce((sum, group) => sum + group.voicings.length, 0);
  const payload: ChatChordResponse = {
    assistantText: composeAssistantText(totalVoicings, unresolved, interpreted.queries),
    queries: interpreted.queries,
    results
  };

  if (unresolved.length > 0) {
    payload.unsupportedRequests = unresolved;
  }

  res.json(payload);
});

