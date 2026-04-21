import type { ChatChordRequest, ChatChordResponse } from "@acordes/shared";

export async function requestChords(payload: ChatChordRequest): Promise<ChatChordResponse> {
  const response = await fetch("/api/chat/chords", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Failed to fetch chord results.");
  }
  return (await response.json()) as ChatChordResponse;
}

