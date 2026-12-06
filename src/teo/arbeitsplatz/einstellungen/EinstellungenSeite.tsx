'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { MockBtn, MockCard, MockCheckbox, MockField, MockFormSection, MockIcon, MockInput, MockProp, MockSegment } from '@/teo/arbeitsplatz/kit'
import { einstellungenSpeichern, type EinstellungenFelder } from '@/teo/arbeitsplatz/aktionen/einstellungen'
import { SOFORTMASSNAHME_FAELLE_KATALOG } from '@/teo/hv/sofortmassnahme-faelle'
import { ApInfo } from '@/teo/arbeitsplatz/shell/ApInfo'
import { ApSheet } from '@/teo/arbeitsplatz/shell/ApSheet'

type Bereich = 'organisation' | 'freigaben' | 'akut' | 'rechtstexte'

const TITEL: Record<Bereich, string> = {
  organisation: 'Organisation bearbeiten',
  freigaben: 'Freigaben bearbeiten',
  akut: 'Sofort an TEO bearbeiten',
  rechtstexte: 'Rechtstexte bearbeiten',
}

/** Stift in der Kartenkopfzeile (Bearbeiten-Regel: Karte zeigt Werte, Ändern im Blatt) */
function StiftKnopf({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <MockBtn kind="ghost" sm type="button" aria-label={label} onClick={onClick}>
      <MockIcon ctx="btn" n="pencil" size={14} />
    </MockBtn>
  )
}

export function EinstellungenSeite({
  start,
  logoUrl,
}: {
  start: EinstellungenFelder
  logoUrl: string | null
}) {
  const router = useRouter()
  const [offen, setOffen] = useState<Bereich | null>(null)
  const [f, setF] = useState(start)
  const [fehler, setFehler] = useState<string | null>(null)
  const [laeuft, starten] = useTransition()
  const bereiche = [...new Set(SOFORTMASSNAHME_FAELLE_KATALOG.map((x) => x.bereich))]
  const akutGewaehlt = SOFORTMASSNAHME_FAELLE_KATALOG.filter((x) => start.akutFallIds.includes(x.id))

  function oeffnen(b: Bereich) {
    setF(start)
    setFehler(null)
    setOffen(b)
  }

  function speichern() {
    setFehler(null)
    starten(async () => {
      const r = await einstellungenSpeichern(f)
      if (!r.ok) {
        setFehler(r.fehler)
        return
      }
      setOffen(null)
      router.refresh()
    })
  }

  const akut = (id: string) =>
    setF((x) => ({ ...x, akutFallIds: x.akutFallIds.includes(id) ? x.akutFallIds.filter((a) => a !== id) : [...x.akutFallIds, id] }))

  return (
    <div className="ap-schmal ap-start">
      <div className="wl-kopf">
        <h1>Einstellungen</h1>
        <p>Für {start.anzeigename || 'Ihre Verwaltung'}</p>
      </div>
      <MockCard title="Organisation" icon="building" actions={<StiftKnopf label="Organisation bearbeiten" onClick={() => oeffnen('organisation')} />}>
        <div className="props">
          <MockProp label="Name">{start.anzeigename || '—'}</MockProp>
          <MockProp label="Art">{start.orgTyp === 'weg' ? 'Selbstverwaltete WEG' : 'Hausverwaltung'}</MockProp>
        </div>
      </MockCard>

      <LogoKarte logoUrl={logoUrl} />

      <MockCard title="Freigaben" icon="shield-check" actions={<StiftKnopf label="Freigaben bearbeiten" onClick={() => oeffnen('freigaben')} />}>
        <div className="props">
          <MockProp label="Ohne Rückfrage">{start.freigabeSchwelle.trim() ? `bis ${start.freigabeSchwelle.trim()} €` : '—'}</MockProp>
        </div>
      </MockCard>

      <MockCard title="Sofort an TEO (ohne Rückfrage)" icon="alert-triangle" actions={<StiftKnopf label="Sofort an TEO bearbeiten" onClick={() => oeffnen('akut')} />}>
        {akutGewaehlt.length ? (
          <div className="props">
            {bereiche
              .filter((b) => akutGewaehlt.some((x) => x.bereich === b))
              .map((b) => (
                <MockProp key={b} label={b}>
                  {akutGewaehlt
                    .filter((x) => x.bereich === b)
                    .map((x) => x.label)
                    .join(', ')}
                </MockProp>
              ))}
          </div>
        ) : (
          <p className="ap-gedimmt">Noch nichts ausgewählt</p>
        )}
      </MockCard>

      <MockCard title="Rechtstexte für den Melde-Link" icon="file-text" actions={<StiftKnopf label="Rechtstexte bearbeiten" onClick={() => oeffnen('rechtstexte')} />}>
        <div className="props">
          <MockProp label="Impressum" link={Boolean(start.impressumUrl)}>
            {start.impressumUrl || '—'}
          </MockProp>
          <MockProp label="Datenschutz" link={Boolean(start.datenschutzUrl)}>
            {start.datenschutzUrl || '—'}
          </MockProp>
        </div>
      </MockCard>

      <ApSheet open={offen !== null} titel={offen ? TITEL[offen] : ''} onClose={() => setOffen(null)} onSpeichern={speichern} laeuft={laeuft}>
        {offen === 'organisation' ? (
          <MockFormSection>
            <MockField label="Name" full>
              <MockInput value={f.anzeigename} onChange={(e) => setF((x) => ({ ...x, anzeigename: e.target.value }))} />
            </MockField>
            <MockField label="Art" full>
              <MockSegment
                value={f.orgTyp}
                onChange={(v) => setF((x) => ({ ...x, orgTyp: v }))}
                options={[
                  { value: 'hv', label: 'Hausverwaltung' },
                  { value: 'weg', label: 'Selbstverwaltete WEG' },
                ]}
              />
            </MockField>
          </MockFormSection>
        ) : null}
        {offen === 'freigaben' ? (
          <MockFormSection>
            <MockField label="Ohne Rückfrage bis (€)" full>
              <MockInput value={f.freigabeSchwelle} onChange={(e) => setF((x) => ({ ...x, freigabeSchwelle: e.target.value }))} inputMode="decimal" />
            </MockField>
          </MockFormSection>
        ) : null}
        {offen === 'akut'
          ? bereiche.map((b) => (
              <div key={b} className="ap-gruppe">
                <div className="form-section-h">{b}</div>
                {SOFORTMASSNAHME_FAELLE_KATALOG.filter((x) => x.bereich === b).map((x) => (
                  <label key={x.id} className="ap-check">
                    <MockCheckbox checked={f.akutFallIds.includes(x.id)} onChange={() => akut(x.id)} />
                    <span>{x.label}</span>
                  </label>
                ))}
              </div>
            ))
          : null}
        {offen === 'rechtstexte' ? (
          <MockFormSection>
            <MockField label="Impressum (Link)" full>
              <MockInput value={f.impressumUrl} onChange={(e) => setF((x) => ({ ...x, impressumUrl: e.target.value }))} placeholder="https://" />
            </MockField>
            <MockField label="Datenschutz (Link)" full>
              <MockInput value={f.datenschutzUrl} onChange={(e) => setF((x) => ({ ...x, datenschutzUrl: e.target.value }))} placeholder="https://" />
            </MockField>
          </MockFormSection>
        ) : null}
        {fehler ? <p className="ap-rot">{fehler}</p> : null}
      </ApSheet>
    </div>
  )
}

/** Logo der Verwaltung — erscheint auf Aushängen, Schadenunterlagen und Jahresbericht (Farben bleiben im TEO-Look). */
function LogoKarte({ logoUrl }: { logoUrl: string | null }) {
  const router = useRouter()
  const [fehler, setFehler] = useState<string | null>(null)
  const [laeuft, starten] = useTransition()

  function senden(init: RequestInit) {
    setFehler(null)
    starten(async () => {
      const res = await fetch('/arbeitsplatz/einstellungen/logo', init)
      const r = (await res.json().catch(() => ({ ok: false }))) as { ok: boolean; fehler?: string }
      if (!r.ok) setFehler(r.fehler ?? 'Das hat nicht geklappt.')
      else router.refresh()
    })
  }

  function hochladen(datei: File | undefined) {
    if (!datei) return
    const fd = new FormData()
    fd.set('datei', datei)
    senden({ method: 'POST', body: fd })
  }

  return (
    <MockCard
      title="Logo"
      icon="photo"
      actions={<ApInfo text="Erscheint oben auf Aushängen, Schadenunterlagen und dem Jahresbericht. PNG, JPG oder WebP, höchstens 2 MB." />}
    >
      <div className="ap-logo-zeile">
        <div className="ap-logo-vorschau">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logoUrl ? <img src={logoUrl} alt="Logo" /> : <span>Noch kein Logo</span>}
        </div>
        <div className="ap-knopfzeile">
          <label className="btn secondary sm">
            <span>{laeuft ? 'Lädt …' : logoUrl ? 'Anderes Logo' : 'Logo hochladen'}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={laeuft} onChange={(e) => hochladen(e.target.files?.[0])} />
          </label>
          {logoUrl ? (
            <MockBtn kind="ghost" sm type="button" disabled={laeuft} onClick={() => senden({ method: 'DELETE' })}>
              Entfernen
            </MockBtn>
          ) : null}
        </div>
      </div>
      {fehler ? <p className="ap-rot">{fehler}</p> : null}
    </MockCard>
  )
}
