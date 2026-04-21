import { describe, expect, it } from "vitest";
import { getVoicingsForQuery } from "../src/services/chordService.js";

describe("getVoicingsForQuery", () => {
  it("returns at least 3 voicings for major chords", () => {
    const voicings = getVoicingsForQuery({
      root: "C",
      quality: "major",
      count: 3,
      filters: []
    });
    expect(voicings.length).toBe(3);
  });

  it("returns tone analysis with notes and degrees", () => {
    const voicings = getVoicingsForQuery({
      root: "E",
      quality: "minor",
      count: 3,
      filters: []
    });
    expect(voicings[0].toneAnalysis.some((t) => t.note !== null && t.degree !== null)).toBe(true);
  });

  it("filters by triad tag", () => {
    const voicings = getVoicingsForQuery({
      root: "A",
      quality: "dominant7",
      count: 3,
      filters: ["triad"]
    });
    expect(voicings.length).toBe(3);
    expect(voicings[0].tags).toContain("triad");
  });

  it("does not return duplicated shapes for same chord", () => {
    const voicings = getVoicingsForQuery({
      root: "A",
      quality: "major",
      count: 6,
      filters: []
    });
    const keys = voicings.map((v) =>
      v.strings
        .map((s) => {
          if (s.state === "mute") return "x";
          if (s.state === "open") return "0";
          return String(s.fret ?? 0);
        })
        .join("-")
    );
    expect(new Set(keys).size).toBe(voicings.length);
  });

  it("falls back to partial matches when strict filters are too restrictive", () => {
    const voicings = getVoicingsForQuery({
      root: "A",
      quality: "major",
      count: 4,
      filters: ["open", "triad"]
    });
    expect(voicings.length).toBeGreaterThan(0);
  });
});
