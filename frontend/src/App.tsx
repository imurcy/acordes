import { useState } from "react";
import type { ChatChordResponse, ChatTurn } from "@acordes/shared";
import { requestChords } from "./lib/api";
import { ChordCard } from "./components/ChordCard";

const QUICK_PROMPTS = [
  "Show me 3 C major chord shapes",
  "Give me open A7 voicings",
  "More alternatives for Dm"
];

export function App() {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<ChatTurn[]>([
    {
      role: "assistant",
      content: "Ask me for guitar chords in English notation (A, B, C, D... plus m and 7)."
    }
  ]);
  const [result, setResult] = useState<ChatChordResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(message: string) {
    const trimmed = message.trim();
    if (!trimmed || loading) {
      return;
    }
    const userTurn: ChatTurn = { role: "user", content: trimmed };
    const nextHistory = [...history, userTurn];
    setHistory(nextHistory);
    setInput("");
    setLoading(true);
    try {
      const response = await requestChords({ message: trimmed, history: nextHistory.slice(-8) });
      setResult(response);
      setHistory((prev) => [...prev, { role: "assistant", content: response.assistantText }]);
    } catch {
      setHistory((prev) => [
        ...prev,
        { role: "assistant", content: "Request failed. Check backend server and try again." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="chat-panel">
        <h1>FretTalk Builder</h1>
        <p className="subtitle">Conversational guitar chord constructor with visual voicings.</p>
        <div className="history">
          {history.map((turn, idx) => (
            <div key={`${turn.role}-${idx}`} className={`message message-${turn.role}`}>
              <strong>{turn.role === "user" ? "You" : "Coach"}</strong>
              <p>{turn.content}</p>
            </div>
          ))}
        </div>
        <div className="quick-prompts">
          {QUICK_PROMPTS.map((prompt) => (
            <button key={prompt} onClick={() => handleSubmit(prompt)} type="button" disabled={loading}>
              {prompt}
            </button>
          ))}
        </div>
        <form
          className="chat-input"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit(input);
          }}
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Example: Show me 5 voicings for Em and D7"
          />
          <button type="submit" disabled={loading}>
            {loading ? "..." : "Send"}
          </button>
        </form>
      </section>

      <section className="results-panel">
        <h2>Chord Results</h2>
        {!result ? <p className="empty-state">Your chord variations will appear here.</p> : null}
        {result?.results.map((group) => (
          <section key={`${group.query.root}-${group.query.quality}`} className="chord-group">
            <header className="chord-group-header">
              <h3>
                {group.query.root} {group.query.quality}
              </h3>
              <p>{group.voicings.length} variations</p>
            </header>
            <div className="cards-grid">
              {group.voicings.map((voicing) => (
                <ChordCard key={voicing.id} voicing={voicing} />
              ))}
            </div>
          </section>
        ))}
        {result?.unsupportedRequests?.length ? (
          <div className="warning-box">
            <strong>Unsupported parts:</strong> {result.unsupportedRequests.join(", ")}
          </div>
        ) : null}
      </section>
    </main>
  );
}

