import type { CSSProperties } from "react";

/**
 * Großer Satz, der sich beim Scrollen Wort für Wort füllt (grau → dunkel).
 * Ohne Unterstützung für scroll-gesteuerte Animationen oder bei „Bewegung reduzieren“ steht er sofort dunkel da.
 */
export function TeoWortSatz({ text }: { text: string }) {
  const woerter = text.split(" ");
  return (
    <p className="ts-wortsatz" style={{ "--n": woerter.length } as CSSProperties}>
      {woerter.map((w, i) => (
        <span key={i} style={{ "--w": i } as CSSProperties}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
