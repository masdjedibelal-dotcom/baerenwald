import { redirect } from 'next/navigation'

import { ladeEinheiten } from '@/teo/arbeitsplatz/daten/einheiten'
import { ladeObjekte } from '@/teo/arbeitsplatz/daten/objekte'
import { ladeApKontext } from '@/teo/arbeitsplatz/kontext'
import { darf } from '@/teo/arbeitsplatz/rechte'
import { NeuerVorgang } from '@/teo/arbeitsplatz/vorgaenge/NeuerVorgang'

export const metadata = { title: 'Neuer Vorgang' }

export default async function NeuerVorgangSeite({ searchParams }: { searchParams: Promise<{ objekt?: string; art?: string; leistung?: string }> }) {
  const { objekt, art, leistung } = await searchParams
  const k = await ladeApKontext()
  if (!k) redirect('/portal/login')
  if (!darf(k.person, 'vorgang.anlegen')) redirect('/arbeitsplatz/vorgaenge')
  const objekte = await ladeObjekte(k)
  if (!objekte.length) redirect('/arbeitsplatz/objekte')
  const einheiten = await ladeEinheiten(k.org.id, objekte.map((o) => o.id))
  return (
    <NeuerVorgang
      objekte={objekte.map((o) => ({ id: o.id, name: o.name }))}
      einheiten={einheiten.map((e) => ({ objektId: e.objektId, bezeichnung: e.bezeichnung }))}
      vorauswahl={objekt ?? null}
      leistungModus={art === 'leistung'}
      leistungVorauswahl={leistung ?? null}
    />
  )
}
