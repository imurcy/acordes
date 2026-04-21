import type { ChordVoicing } from "@acordes/shared";

interface Props {
  voicing: ChordVoicing;
}

const STRING_X = [0, 24, 48, 72, 96, 120];
const FRET_Y = [0, 26, 52, 78, 104, 130];

export function ChordDiagram({ voicing }: Props) {
  const frettedValues = voicing.strings
    .filter((s) => s.state === "fret")
    .map((s) => s.fret ?? 0)
    .filter((fret) => fret > 0);
  const hasOpenStrings = voicing.strings.some((s) => s.state === "open");
  const startFret = frettedValues.length > 0 ? Math.min(...frettedValues) : 1;
  const showStartFret = !hasOpenStrings && startFret > 0;

  return (
    <svg viewBox="-26 -30 158 170" className="chord-diagram" role="img" aria-label={`${voicing.chordSymbol} diagram`}>
      <rect x={0} y={0} width={120} height={130} fill="transparent" />
      {STRING_X.map((x) => (
        <line key={`s-${x}`} x1={x} y1={0} x2={x} y2={130} stroke="#28211d" strokeWidth={2} />
      ))}
      {FRET_Y.map((y, idx) => (
        <line key={`f-${y}`} x1={0} y1={y} x2={120} y2={y} stroke="#28211d" strokeWidth={idx === 0 ? 5 : 2} />
      ))}

      {voicing.strings.map((stringInfo) => {
        const x = STRING_X[stringInfo.stringNumber - 1];
        if (stringInfo.state === "mute") {
          return (
            <text key={`mute-${stringInfo.stringNumber}`} x={x} y={-10} textAnchor="middle" className="string-mark">
              X
            </text>
          );
        }
        if (stringInfo.state === "open") {
          return (
            <circle
              key={`open-${stringInfo.stringNumber}`}
              cx={x}
              cy={-10}
              r={5}
              fill="none"
              stroke="#28211d"
              strokeWidth={2}
            />
          );
        }
        return null;
      })}

      {voicing.fingers.map((finger) => {
        const x = STRING_X[finger.stringNumber - 1];
        const y = ((finger.fret - voicing.baseFret) + 0.5) * 26;
        return (
          <g key={`${finger.stringNumber}-${finger.fret}`}>
            <circle cx={x} cy={y} r={8} fill="#0f172a" />
            <text x={x} y={y + 3} textAnchor="middle" className="finger-text">
              {finger.finger}
            </text>
          </g>
        );
      })}

      {showStartFret ? (
        <text x={-22} y={20} textAnchor="start" className="base-fret-text">
          {startFret}fr
        </text>
      ) : null}
    </svg>
  );
}
