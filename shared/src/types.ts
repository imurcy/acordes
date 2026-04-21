export type ChordQuality = "major" | "minor" | "dominant7";

export type VariationTag = "open" | "barre" | "triad" | "alt-position";

export type StringState = "mute" | "open" | "fret";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatChordRequest {
  message: string;
  history?: ChatTurn[];
}

export interface NormalizedChordQuery {
  root: string;
  quality: ChordQuality;
  count: number;
  filters: VariationTag[];
}

export interface StringPosition {
  stringNumber: number;
  state: StringState;
  fret?: number;
}

export interface FingerPlacement {
  stringNumber: number;
  fret: number;
  finger: 1 | 2 | 3 | 4;
}

export interface ToneAnalysis {
  stringNumber: number;
  note: string | null;
  degree: string | null;
}

export interface ChordVoicing {
  id: string;
  chordSymbol: string;
  quality: ChordQuality;
  baseFret: number;
  strings: StringPosition[];
  fingers: FingerPlacement[];
  toneAnalysis: ToneAnalysis[];
  tags: VariationTag[];
}

export interface ChordVoicingGroup {
  query: NormalizedChordQuery;
  voicings: ChordVoicing[];
}

export interface ChatChordResponse {
  assistantText: string;
  queries: NormalizedChordQuery[];
  results: ChordVoicingGroup[];
  unsupportedRequests?: string[];
}

