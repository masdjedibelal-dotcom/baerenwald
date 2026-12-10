"use client";

import { useState, type ReactNode } from "react";

/** Praxisfälle zum Umschalten (So arbeiten wir). Die Inhalte kommen fertig vom Server. */
export function TeoFallTabs({ faelle }: { faelle: { id: string; name: string; inhalt: ReactNode }[] }) {
  const [aktiv, setAktiv] = useState(faelle[0]?.id);
  return (
    <div>
      <div className="tn-tabs" role="tablist" aria-label="Praxisfälle">
        {faelle.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            id={`fall-tab-${f.id}`}
            aria-controls={`fall-${f.id}`}
            aria-selected={aktiv === f.id}
            className="tn-tab"
            onClick={() => setAktiv(f.id)}
          >
            {f.name}
          </button>
        ))}
      </div>
      {faelle.map((f) => (
        <div key={f.id} id={`fall-${f.id}`} role="tabpanel" aria-labelledby={`fall-tab-${f.id}`} hidden={aktiv !== f.id}>
          {f.inhalt}
        </div>
      ))}
    </div>
  );
}
