import type {
  ChordVoicing,
  FingerPlacement,
  NormalizedChordQuery,
  StringPosition,
  ToneAnalysis
} from "@acordes/shared";
import { CHORD_TEMPLATES } from "../catalog/chordTemplates.js";
import { OPEN_VOICINGS } from "../catalog/openVoicings.js";
import {
  findRootFretOnString,
  getOpenStringNote,
  intervalDegree,
  noteAt,
  symbolForChord
} from "../lib/musicTheory.js";

function buildStringPosition(stringNumber: number, absoluteFret: number | null): StringPosition {
  if (absoluteFret === null) {
    return { stringNumber, state: "mute" };
  }
  if (absoluteFret === 0) {
    return { stringNumber, state: "open" };
  }
  return { stringNumber, state: "fret", fret: absoluteFret };
}

function buildToneAnalysis(root: string, strings: StringPosition[]): ToneAnalysis[] {
  return strings.map((s) => {
    if (s.state === "mute") {
      return { stringNumber: s.stringNumber, note: null, degree: null };
    }
    const open = getOpenStringNote(s.stringNumber);
    const fret = s.state === "open" ? 0 : s.fret ?? 0;
    const note = noteAt(open, fret);
    return {
      stringNumber: s.stringNumber,
      note,
      degree: intervalDegree(root, note)
    };
  });
}

function buildFingers(
  absoluteFrets: Array<number | null>,
  fingers: Array<1 | 2 | 3 | 4 | null>
): FingerPlacement[] {
  const result: FingerPlacement[] = [];
  for (let i = 0; i < absoluteFrets.length; i += 1) {
    const fret = absoluteFrets[i];
    const finger = fingers[i];
    if (fret !== null && fret > 0 && finger !== null) {
      result.push({
        stringNumber: i + 1,
        fret,
        finger
      });
    }
  }
  return result;
}

function toBaseFret(absoluteFrets: Array<number | null>): number {
  const fretted = absoluteFrets.filter((f): f is number => typeof f === "number" && f > 0);
  if (fretted.length === 0) {
    return 1;
  }
  const min = Math.min(...fretted);
  return min <= 3 ? 1 : min;
}

function voicingShapeKey(voicing: ChordVoicing): string {
  const stringsKey = voicing.strings
    .map((s) => {
      if (s.state === "mute") {
        return "x";
      }
      if (s.state === "open") {
        return "0";
      }
      return String(s.fret ?? 0);
    })
    .join("-");
  return `${voicing.chordSymbol}:${stringsKey}`;
}

function firstSoundingDegree(voicing: ChordVoicing): string | null {
  for (const s of voicing.strings) {
    if (s.state === "mute") {
      continue;
    }
    const degree = voicing.toneAnalysis.find((t) => t.stringNumber === s.stringNumber)?.degree ?? null;
    return degree;
  }
  return null;
}

function uncommonScore(voicing: ChordVoicing): number {
  const hasOpen = voicing.strings.some((s) => s.state === "open");
  const hasAlt = voicing.tags.includes("alt-position");
  const hasTriad = voicing.tags.includes("triad");
  const bassDegree = firstSoundingDegree(voicing);
  const isInversion = bassDegree !== null && bassDegree !== "I";
  let score = 0;
  if (hasAlt) score += 4;
  if (hasTriad) score += 3;
  if (!hasOpen) score += 2;
  if (isInversion) score += 3;
  if (voicing.baseFret > 1) score += Math.min(voicing.baseFret, 12) / 2;
  if (hasOpen && voicing.baseFret === 1) score -= 1;
  return score;
}

function matchesAllFilters(voicing: ChordVoicing, filters: NormalizedChordQuery["filters"]): boolean {
  return filters.every((filter) => voicing.tags.includes(filter));
}

function matchingFiltersCount(voicing: ChordVoicing, filters: NormalizedChordQuery["filters"]): number {
  return filters.filter((filter) => voicing.tags.includes(filter)).length;
}

export function getVoicingsForQuery(query: NormalizedChordQuery): ChordVoicing[] {
  const openPresetVoicings = OPEN_VOICINGS.filter(
    (preset) => preset.root === query.root && preset.quality === query.quality
  ).map((preset) => {
    const strings = preset.frets.map((fret, idx) => buildStringPosition(idx + 1, fret));
    const voicing: ChordVoicing = {
      id: preset.id,
      chordSymbol: symbolForChord(query.root, query.quality),
      quality: query.quality,
      baseFret: 1,
      strings,
      fingers: buildFingers(preset.frets, preset.fingers),
      toneAnalysis: buildToneAnalysis(query.root, strings),
      tags: preset.tags
    };
    return voicing;
  });

  const templates = CHORD_TEMPLATES.filter((t) => t.quality === query.quality);

  const rootSymbol = symbolForChord(query.root, query.quality);
  const templateVoicings = templates.map((template) => {
    const rootFret = findRootFretOnString(query.root, template.rootString);
    const absoluteFrets = template.offsets.map((offset) => (offset === null ? null : rootFret + offset));
    const strings = absoluteFrets.map((fret, idx) => buildStringPosition(idx + 1, fret));
    const toneAnalysis = buildToneAnalysis(query.root, strings);
    const voicing: ChordVoicing = {
      id: `${rootSymbol}-${template.id}-${rootFret}`,
      chordSymbol: rootSymbol,
      quality: query.quality,
      baseFret: toBaseFret(absoluteFrets),
      strings,
      fingers: buildFingers(absoluteFrets, template.fingers),
      toneAnalysis,
      tags: template.tags
    };
    return voicing;
  });

  const all = [...openPresetVoicings, ...templateVoicings];
  const unique: ChordVoicing[] = [];
  const seenShapes = new Set<string>();

  for (const voicing of all) {
    const key = voicingShapeKey(voicing);
    if (seenShapes.has(key)) {
      continue;
    }
    seenShapes.add(key);
    unique.push(voicing);
  }

  const ranked = [...unique].sort((a, b) => uncommonScore(b) - uncommonScore(a));

  if (query.filters.length === 0) {
    return ranked.slice(0, query.count);
  }

  const strict = ranked.filter((v) => matchesAllFilters(v, query.filters));
  if (strict.length >= query.count) {
    return strict.slice(0, query.count);
  }

  const partial = ranked
    .filter((v) => !matchesAllFilters(v, query.filters))
    .sort((a, b) => matchingFiltersCount(b, query.filters) - matchingFiltersCount(a, query.filters));

  return [...strict, ...partial].slice(0, query.count);
}
