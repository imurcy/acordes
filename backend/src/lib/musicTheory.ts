import type { ChordQuality } from "@acordes/shared";

const NOTES_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const ENHARMONIC_MAP: Record<string, string> = {
  Db: "C#",
  Eb: "D#",
  Fb: "E",
  Gb: "F#",
  Ab: "G#",
  Bb: "A#",
  "B#": "C",
  "E#": "F",
  Cb: "B"
};

const TUNING = ["E", "A", "D", "G", "B", "E"] as const;

const DEGREE_BY_INTERVAL = new Map<number, string>([
  [0, "I"],
  [1, "bII"],
  [2, "II"],
  [3, "bIII"],
  [4, "III"],
  [5, "IV"],
  [6, "bV"],
  [7, "V"],
  [8, "bVI"],
  [9, "VI"],
  [10, "bVII"],
  [11, "VII"]
]);

export function normalizeRoot(root: string): string | null {
  const trimmed = root.trim();
  const maybe = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  if (NOTES_SHARP.includes(maybe as (typeof NOTES_SHARP)[number])) {
    return maybe;
  }
  if (ENHARMONIC_MAP[maybe]) {
    return ENHARMONIC_MAP[maybe];
  }
  return null;
}

export function noteIndex(note: string): number {
  return NOTES_SHARP.indexOf(note as (typeof NOTES_SHARP)[number]);
}

export function noteAt(baseNote: string, fret: number): string {
  const idx = noteIndex(baseNote);
  return NOTES_SHARP[(idx + fret) % 12];
}

export function intervalDegree(root: string, note: string): string {
  const diff = (noteIndex(note) - noteIndex(root) + 12) % 12;
  return DEGREE_BY_INTERVAL.get(diff) ?? "?";
}

export function getOpenStringNote(stringNumber: number): string {
  return TUNING[stringNumber - 1];
}

export function findRootFretOnString(root: string, stringNumber: number): number {
  const open = getOpenStringNote(stringNumber);
  return (noteIndex(root) - noteIndex(open) + 12) % 12;
}

export function symbolForChord(root: string, quality: ChordQuality): string {
  if (quality === "major") {
    return root;
  }
  if (quality === "minor") {
    return `${root}m`;
  }
  return `${root}7`;
}

export function qualityLabel(quality: ChordQuality): string {
  if (quality === "major") {
    return "major";
  }
  if (quality === "minor") {
    return "minor";
  }
  return "dominant 7";
}
