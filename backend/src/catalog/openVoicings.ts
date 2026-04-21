import type { ChordQuality, VariationTag } from "@acordes/shared";

export interface OpenVoicingPreset {
  id: string;
  root: string;
  quality: ChordQuality;
  tags: VariationTag[];
  frets: Array<number | null>;
  fingers: Array<1 | 2 | 3 | 4 | null>;
}

export const OPEN_VOICINGS: OpenVoicingPreset[] = [
  { id: "c-major-open", root: "C", quality: "major", tags: ["open"], frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null] },
  { id: "a-major-open", root: "A", quality: "major", tags: ["open"], frets: [null, 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null] },
  { id: "g-major-open", root: "G", quality: "major", tags: ["open"], frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, null, null, null, 3] },
  { id: "e-major-open", root: "E", quality: "major", tags: ["open"], frets: [0, 2, 2, 1, 0, 0], fingers: [null, 2, 3, 1, null, null] },
  { id: "d-major-open", root: "D", quality: "major", tags: ["open"], frets: [null, null, 0, 2, 3, 2], fingers: [null, null, null, 1, 3, 2] },

  { id: "am-open", root: "A", quality: "minor", tags: ["open"], frets: [null, 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null] },
  { id: "em-open", root: "E", quality: "minor", tags: ["open"], frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null] },
  { id: "dm-open", root: "D", quality: "minor", tags: ["open"], frets: [null, null, 0, 2, 3, 1], fingers: [null, null, null, 2, 3, 1] },

  { id: "a7-open", root: "A", quality: "dominant7", tags: ["open"], frets: [null, 0, 2, 0, 2, 0], fingers: [null, null, 1, null, 2, null] },
  { id: "e7-open", root: "E", quality: "dominant7", tags: ["open"], frets: [0, 2, 0, 1, 0, 0], fingers: [null, 2, null, 1, null, null] },
  { id: "d7-open", root: "D", quality: "dominant7", tags: ["open"], frets: [null, null, 0, 2, 1, 2], fingers: [null, null, null, 2, 1, 3] },
  { id: "c7-open", root: "C", quality: "dominant7", tags: ["open"], frets: [null, 3, 2, 3, 1, 0], fingers: [null, 3, 2, 4, 1, null] },
  { id: "g7-open", root: "G", quality: "dominant7", tags: ["open"], frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, null, null, null, 1] }
];

