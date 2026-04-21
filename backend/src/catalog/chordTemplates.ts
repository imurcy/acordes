import type { ChordQuality, VariationTag } from "@acordes/shared";

export interface ChordTemplate {
  id: string;
  quality: ChordQuality;
  tags: VariationTag[];
  rootString: number;
  offsets: Array<number | null>;
  fingers: Array<1 | 2 | 3 | 4 | null>;
}

export const CHORD_TEMPLATES: ChordTemplate[] = [
  {
    id: "major-e-shape",
    quality: "major",
    tags: ["barre", "alt-position"],
    rootString: 1,
    offsets: [0, 2, 2, 1, 0, 0],
    fingers: [1, 3, 4, 2, 1, 1]
  },
  {
    id: "major-a-shape",
    quality: "major",
    tags: ["barre", "alt-position"],
    rootString: 2,
    offsets: [null, 0, 2, 2, 2, 0],
    fingers: [null, 1, 3, 4, 2, 1]
  },
  {
    id: "major-a-shape-triad",
    quality: "major",
    tags: ["triad", "alt-position"],
    rootString: 2,
    offsets: [null, null, 2, 2, 2, 0],
    fingers: [null, null, 2, 3, 4, 1]
  },
  {
    id: "minor-e-shape",
    quality: "minor",
    tags: ["barre", "alt-position"],
    rootString: 1,
    offsets: [0, 2, 2, 0, 0, 0],
    fingers: [1, 3, 4, 1, 1, 1]
  },
  {
    id: "minor-a-shape",
    quality: "minor",
    tags: ["barre", "alt-position"],
    rootString: 2,
    offsets: [null, 0, 2, 2, 1, 0],
    fingers: [null, 1, 3, 4, 2, 1]
  },
  {
    id: "minor-a-shape-triad",
    quality: "minor",
    tags: ["triad", "alt-position"],
    rootString: 2,
    offsets: [null, null, 2, 2, 1, 0],
    fingers: [null, null, 3, 4, 2, 1]
  },
  {
    id: "dom7-e-shape",
    quality: "dominant7",
    tags: ["barre", "alt-position"],
    rootString: 1,
    offsets: [0, 2, 0, 1, 0, 0],
    fingers: [1, 3, 1, 2, 1, 1]
  },
  {
    id: "dom7-a-shape",
    quality: "dominant7",
    tags: ["barre", "alt-position"],
    rootString: 2,
    offsets: [null, 0, 2, 0, 2, 0],
    fingers: [null, 1, 3, 1, 4, 1]
  },
  {
    id: "dom7-a-shape-triad",
    quality: "dominant7",
    tags: ["triad", "alt-position"],
    rootString: 2,
    offsets: [null, null, 2, 0, 2, 0],
    fingers: [null, null, 2, 1, 3, 1]
  }
];

