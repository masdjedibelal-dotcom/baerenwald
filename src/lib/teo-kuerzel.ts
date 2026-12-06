/**
 * Kürzel für die Konto-Plakette (z. B. „Max Muster“ → „MM“).
 * Eigene Datei ohne "use client", damit auch Server-Seiten (MeinTEO) sie aufrufen können.
 */
export function teoKuerzel(name: string | null | undefined, fallback = "T"): string {
  return (
    (name ?? "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => t[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || fallback
  );
}
