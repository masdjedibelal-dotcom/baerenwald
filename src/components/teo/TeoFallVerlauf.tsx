import Link from "next/link";

import { TEO_LINK_ANFRAGE } from "@/components/teo/TeoRahmen";

/** Ein typischer Wasserschaden, Schritt für Schritt (statt Vergleichskarten „ohne/mit“). */
const VERLAUF = [
  { wann: "Montag, 7:40", wer: "Mieterin", text: "Meldet einen Wasserfleck an der Treppenhausdecke, per QR-Code im Haus, mit Foto." },
  { wann: "Montag, 8:10", wer: "teo", text: "Ruft die Mieterin zurück und schickt den Installateur. Die Verwaltung sieht die Meldung im Portal." },
  { wann: "Montag, 11:00", wer: "Installateur", text: "Findet die undichte Leitung in der Wohnung darüber und dichtet sie ab. Fotos liegen im Vorgang." },
  { wann: "Dienstag", wer: "teo", text: "Stellt die Trocknung auf. Die Unterlagen für die Versicherung sind schon zusammengestellt." },
  { wann: "Freitag", wer: "Maler", text: "Streicht die Decke. Wir nehmen ab, mit Fotos, und schicken eine Rechnung." },
] as const;

export function TeoFallVerlauf({ mitKnopf = true }: { mitKnopf?: boolean }) {
  return (
    <div className="ts-verlauf">
      <ol className="ts-verlauf__liste">
        {VERLAUF.map((v) => (
          <li key={v.wann} className="ts-verlauf__schritt">
            <span className="ts-verlauf__wann">{v.wann}</span>
            <div className="ts-verlauf__inhalt">
              <span className="ts-verlauf__wer">{v.wer}</span>
              <p>{v.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="ts-verlauf__schluss">Die Verwaltung hat dafür kein einziges Mal telefoniert.</p>
      {mitKnopf ? (
        <p className="ts-verlauf__knopf">
          <Link href={`${TEO_LINK_ANFRAGE}?l=schaden`} className="teo-btn">
            Schaden melden
          </Link>
        </p>
      ) : null}
    </div>
  );
}
