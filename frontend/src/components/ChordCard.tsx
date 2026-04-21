import type { ChordVoicing } from "@acordes/shared";
import { ChordDiagram } from "./ChordDiagram";

interface Props {
  voicing: ChordVoicing;
}

export function ChordCard({ voicing }: Props) {
  const fretByString = new Map(voicing.strings.map((s) => [s.stringNumber, s]));

  return (
    <article className="chord-card">
      <header className="chord-card-header">
        <h3>{voicing.chordSymbol}</h3>
        <p>{voicing.tags.join(" / ")}</p>
      </header>
      <ChordDiagram voicing={voicing} />
      <table className="tone-table">
        <thead>
          <tr>
            <th>String</th>
            <th>Fret</th>
            <th>Note</th>
            <th>Function</th>
          </tr>
        </thead>
        <tbody>
          {voicing.toneAnalysis.map((tone) => {
            const stringState = fretByString.get(tone.stringNumber);
            let fretLabel = "-";
            if (stringState?.state === "mute") {
              fretLabel = "X";
            } else if (stringState?.state === "open") {
              fretLabel = "0";
            } else if (stringState?.state === "fret") {
              fretLabel = String(stringState.fret ?? "-");
            }

            return (
              <tr key={tone.stringNumber}>
                <td>{tone.stringNumber}</td>
                <td>{fretLabel}</td>
                <td>{tone.note ?? "-"}</td>
                <td>{tone.degree ?? "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </article>
  );
}
