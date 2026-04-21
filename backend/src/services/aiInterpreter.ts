import type { ChatTurn, ChordQuality, NormalizedChordQuery, VariationTag } from "@acordes/shared";
import { normalizeRoot, qualityLabel } from "../lib/musicTheory.js";

const CHORD_REGEX = /\b([A-G](?:#|b)?)(maj7|m7|m|7|dim|aug|sus2|sus4|sus)?\b/gi;

interface InterpretationResult {
  queries: NormalizedChordQuery[];
  unsupported: string[];
}

function parseQuality(token: string | undefined): ChordQuality | null {
  if (!token || token.length === 0) {
    return "major";
  }
  if (token === "m") {
    return "minor";
  }
  if (token === "7") {
    return "dominant7";
  }
  return null;
}

function extractCount(message: string): number {
  const numberMatch = message.match(/\b([3-9]|10)\b/);
  if (numberMatch) {
    const parsed = Number(numberMatch[1]);
    if (!Number.isNaN(parsed) && parsed > 0) {
      return Math.min(parsed, 10);
    }
  }
  if (/\b(more|mas|más|alternatives|variations)\b/i.test(message)) {
    return 8;
  }
  return 6;
}

function hasUncommonFocus(message: string): boolean {
  return /\b(less common|uncommon|rare|inversion|inversions|alt|alternate|higher fret|upper fret|high fret|trastes altos|menos comun|menos comunes|inversiones|voicings)\b/i.test(
    message
  );
}

function wantsTraditionalFocus(message: string): boolean {
  return /\b(basic|traditional|common|open beginner|principiante|basico|tradicional)\b/i.test(message);
}

function extractFilters(message: string): VariationTag[] {
  const filters = new Set<VariationTag>();
  if (/\bopen|abiert/i.test(message)) {
    filters.add("open");
  }
  if (/\bbarre|cejilla|cejillas\b/i.test(message)) {
    filters.add("barre");
  }
  if (/\btriad|triada|triadas\b/i.test(message)) {
    filters.add("triad");
  }
  if (hasUncommonFocus(message) && !wantsTraditionalFocus(message)) {
    filters.add("alt-position");
    filters.add("triad");
  }
  return Array.from(filters);
}

function fallbackInterpret(message: string): InterpretationResult {
  const unsupported: string[] = [];
  const count = extractCount(message);
  const filters = extractFilters(message);
  const queries: NormalizedChordQuery[] = [];
  const seen = new Set<string>();

  for (const m of message.matchAll(CHORD_REGEX)) {
    const rawRoot = m[1] ?? "";
    const rawQuality = m[2];
    const normalizedRoot = normalizeRoot(rawRoot);
    const quality = parseQuality(rawQuality);
    if (!normalizedRoot || !quality) {
      unsupported.push(m[0]);
      continue;
    }
    const key = `${normalizedRoot}-${quality}`;
    if (!seen.has(key)) {
      queries.push({
        root: normalizedRoot,
        quality,
        count,
        filters
      });
      seen.add(key);
    }
  }

  if (queries.length === 0) {
    unsupported.push("No se detecto ningun acorde soportado (usa A-G con opcionales m o 7).");
  }

  return { queries, unsupported };
}

export async function interpretChordRequest(message: string, history: ChatTurn[] = []): Promise<InterpretationResult> {
  const openAiApiKey = process.env.OPENAI_API_KEY;
  if (!openAiApiKey) {
    return fallbackInterpret(message);
  }

  try {
    const prompt = [
      "Extract guitar chord requests and return strict JSON.",
      "Only support qualities: major, minor, dominant7.",
      "Default behavior should prioritize less common voicings: inversions, upper fretboard shapes, and alternative positions.",
      "When user does not ask for a traditional/basic shape, prefer filters alt-position and triad, and count 6 or more.",
      "When user asks unsupported qualities (dim, aug, sus, maj7, m7), include in unsupported list.",
      "Return shape: { queries: [{ root, quality, count, filters }], unsupported: [] }.",
      "roots must be A, A#, B, C, C#, D, D#, E, F, F#, G, G#."
    ].join(" ");
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiApiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: prompt },
          ...history.map((h) => ({ role: h.role, content: h.content })),
          { role: "user", content: message }
        ]
      })
    });

    if (!response.ok) {
      return fallbackInterpret(message);
    }
    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) {
      return fallbackInterpret(message);
    }
    const parsed = JSON.parse(content) as InterpretationResult;
    const safeQueries = parsed.queries
      .map((q) => ({
        root: normalizeRoot(q.root) ?? q.root,
        quality: q.quality,
        count: Math.min(Math.max(q.count || 6, 1), 10),
        filters: (q.filters || []).filter((f): f is VariationTag => ["open", "barre", "triad", "alt-position"].includes(f))
      }))
      .filter((q) => q.root && ["major", "minor", "dominant7"].includes(q.quality));

    const queryWithFallbackBias = safeQueries.map((q) => {
      if (q.filters.length > 0 || wantsTraditionalFocus(message)) {
        return q;
      }
      return {
        ...q,
        count: Math.max(q.count, 6),
        filters: ["alt-position", "triad"]
      };
    });

    return {
      queries: queryWithFallbackBias,
      unsupported: parsed.unsupported ?? []
    };
  } catch {
    return fallbackInterpret(message);
  }
}

export function composeAssistantText(resultsCount: number, unsupported: string[], queries: NormalizedChordQuery[]): string {
  if (queries.length === 0) {
    return "No pude identificar acordes validos. Prueba con algo como: 'Show me 3 C chords' o 'A7 open voicings'.";
  }
  const base = `Encontre ${resultsCount} variaciones para ${queries.map((q) => `${q.root} ${qualityLabel(q.quality)}`).join(", ")}.`;
  if (unsupported.length === 0) {
    return base;
  }
  return `${base} Nota: aun no soporto estas solicitudes: ${unsupported.join(", ")}.`;
}
