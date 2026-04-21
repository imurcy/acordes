import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ChordVoicing } from "@acordes/shared";
import { ChordCard } from "../components/ChordCard";

const voicing: ChordVoicing = {
  id: "a7-test",
  chordSymbol: "A7",
  quality: "dominant7",
  baseFret: 5,
  strings: [
    { stringNumber: 1, state: "fret", fret: 5 },
    { stringNumber: 2, state: "fret", fret: 7 },
    { stringNumber: 3, state: "fret", fret: 5 },
    { stringNumber: 4, state: "fret", fret: 6 },
    { stringNumber: 5, state: "fret", fret: 5 },
    { stringNumber: 6, state: "fret", fret: 5 }
  ],
  fingers: [
    { stringNumber: 1, fret: 5, finger: 1 },
    { stringNumber: 2, fret: 7, finger: 3 },
    { stringNumber: 3, fret: 5, finger: 1 },
    { stringNumber: 4, fret: 6, finger: 2 },
    { stringNumber: 5, fret: 5, finger: 1 },
    { stringNumber: 6, fret: 5, finger: 1 }
  ],
  toneAnalysis: [
    { stringNumber: 1, note: "A", degree: "I" },
    { stringNumber: 2, note: "E", degree: "V" },
    { stringNumber: 3, note: "G", degree: "bVII" },
    { stringNumber: 4, note: "C#", degree: "III" },
    { stringNumber: 5, note: "E", degree: "V" },
    { stringNumber: 6, note: "A", degree: "I" }
  ],
  tags: ["barre", "alt-position"]
};

describe("ChordCard", () => {
  it("shows fret numbers in the analysis table", () => {
    render(<ChordCard voicing={voicing} />);
    expect(screen.getByText("Fret")).toBeInTheDocument();
    expect(screen.getAllByText("5").length).toBeGreaterThan(0);
    expect(screen.getByText("7")).toBeInTheDocument();
  });
});

