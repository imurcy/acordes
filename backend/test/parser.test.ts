import { describe, expect, it } from "vitest";
import { interpretChordRequest } from "../src/services/aiInterpreter.js";

describe("interpretChordRequest", () => {
  it("parses simple major chord requests", async () => {
    const parsed = await interpretChordRequest("show me 3 C chord shapes");
    expect(parsed.queries.length).toBe(1);
    expect(parsed.queries[0]).toMatchObject({
      root: "C",
      quality: "major",
      count: 3
    });
  });

  it("parses minor and seventh chords together", async () => {
    const parsed = await interpretChordRequest("give me Am and D7 alternatives");
    expect(parsed.queries.length).toBe(2);
    expect(parsed.queries.map((q) => q.quality)).toEqual(["minor", "dominant7"]);
  });

  it("recognizes open filter and higher count from more alternatives", async () => {
    const parsed = await interpretChordRequest("more open voicings for A7");
    expect(parsed.queries[0].count).toBe(8);
    expect(parsed.queries[0].filters).toContain("open");
  });

  it("biases to uncommon positions when no traditional request is provided", async () => {
    const parsed = await interpretChordRequest("find voicings for E");
    expect(parsed.queries[0].count).toBeGreaterThanOrEqual(6);
    expect(parsed.queries[0].filters).toContain("alt-position");
    expect(parsed.queries[0].filters).toContain("triad");
  });
});
