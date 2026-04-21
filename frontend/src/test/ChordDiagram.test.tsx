import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ChordVoicing } from "@acordes/shared";
import { ChordDiagram } from "../components/ChordDiagram";

const sample: ChordVoicing = {
  id: "c-major-open",
  chordSymbol: "C",
  quality: "major",
  baseFret: 1,
  strings: [
    { stringNumber: 1, state: "mute" },
    { stringNumber: 2, state: "fret", fret: 3 },
    { stringNumber: 3, state: "fret", fret: 2 },
    { stringNumber: 4, state: "open" },
    { stringNumber: 5, state: "open" },
    { stringNumber: 6, state: "open" }
  ],
  fingers: [
    { stringNumber: 2, fret: 3, finger: 3 },
    { stringNumber: 3, fret: 2, finger: 2 }
  ],
  toneAnalysis: [],
  tags: ["open"]
};

describe("ChordDiagram", () => {
  it("renders diagram with aria label", () => {
    render(<ChordDiagram voicing={sample} />);
    expect(screen.getByRole("img", { name: "C diagram" })).toBeInTheDocument();
  });

  it("shows start fret marker when chord does not use open strings", () => {
    const closedShape: ChordVoicing = {
      ...sample,
      chordSymbol: "A7",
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
      ]
    };
    render(<ChordDiagram voicing={closedShape} />);
    expect(screen.getByText("5fr")).toBeInTheDocument();
  });
});
