'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { ladeAnfrageFotosHoch } from '@/lib/funnel/fotos-hochladen'
import { MELDE_BEREICHE } from '@/lib/org/melde-bereiche'
import { MELDE_BEREICH_ICON } from '@/lib/org/melde-bereich-icons'
import { MockBtn, MockField, MockIcon, MockInput, MockSelect, MockTextarea } from '@/teo/arbeitsplatz/kit'
import { vorgangAnlegen } from '@/teo/arbeitsplatz/aktionen/vorgang'
import { TEO_PAKETE, teoPaket } from '@/teo/leistungen/pakete'

const MAX_FOTOS = 8

/** Vergleichsangebote: so läuft es, was die Verwaltung davon hat, welche Maßnahme. */
const VA_SCHRITTE = [
  { icon: 'send', titel: 'Sie fragen an', text: 'Kurz beschreiben, Fotos dazu. Unterlagen wie Gutachten oder alte Angebote schicken Sie uns einfach per Mail.' },
  { icon: 'message', titel: 'Wir melden uns', text: 'Bei Fragen rufen wir an und sehen uns die Maßnahme bei Bedarf vor Ort an.' },
  { icon: 'users', titel: 'Wir fragen an', text: 'In unserem Partnernetz holen wir Angebote ein. Ein Angebot kommt immer direkt von uns als Generalunternehmer.' },
] as const
const VA_VORTEILE = [
  'Die Angebote kommen strukturiert, mit einheitlichem Leistungsverzeichnis. So sind sie vergleichbar.',
  'Wir prüfen die Betriebe nach Qualität, Schnelligkeit und Verfügbarkeit.',
  'Sie haben weniger Arbeit und stimmen sich einfacher mit Ihren Eigentümern ab.',
] as const
const VA_MASSNAHMEN = ['Dach', 'Fassade', 'Fenster & Türen', 'Bad & Leitungen', 'Heizung', 'Elektro', 'Treppenhaus & Malerarbeiten', 'Außenanlagen', 'Etwas anderes'] as const

/** Website-Icons der Leistungen (Lucide) → Tabler-Namen im Arbeitsplatz-Kit */
const PAKET_TABLER: Record<string, string> = {
  'search-check': 'search',
  files: 'files',
  droplets: 'droplet',
  wrench: 'tool',
  'key-round': 'key',
  'calendar-check': 'clipboard-check',
  sparkles: 'sparkles',
  snowflake: 'calendar-event',
}

type Schritt = 'leistung' | 'objekt' | 'bereich' | 'details'

/**
 * Neue Anfrage — geführt wie die Mieter-Meldung: Objekt → Was ist betroffen? → Beschreibung & Fotos.
 * Jeder Schritt eine Frage, Kacheln zum Antippen, unten ein Knopf.
 * Mit `leistungModus`: Leistung anfragen (Objektbegehung, Winterdienst …) → Haus → Notiz; ohne Preis, landet als Anfrage.
 */
export function NeuerVorgang({
  objekte,
  einheiten,
  vorauswahl,
  fertigHref,
  leistungModus = false,
  leistungVorauswahl = null,
}: {
  objekte: Array<{ id: string; name: string }>
  einheiten: Array<{ objektId: string; bezeichnung: string }>
  vorauswahl: string | null
  /** Ziel nach dem Absenden (MeinTEO: /mein); sonst der neue Vorgang im Arbeitsplatz */
  fertigHref?: string
  /** „+“ → Leistung anfragen */
  leistungModus?: boolean
  leistungVorauswahl?: string | null
}) {
  const router = useRouter()
  const start = vorauswahl && objekte.some((o) => o.id === vorauswahl) ? vorauswahl : objekte.length === 1 ? objekte[0]!.id : ''
  const [objektId, setObjektId] = useState(start)
  const [paketId, setPaketId] = useState<string>(leistungModus ? (teoPaket(leistungVorauswahl)?.id ?? '') : '')
  const paket = teoPaket(paketId)
  const nachObjekt: Schritt = leistungModus ? 'details' : 'bereich'
  const [schritt, setSchritt] = useState<Schritt>(
    leistungModus && !paketId ? 'leistung' : start ? nachObjekt : 'objekt',
  )
  const [beschreibung, setBeschreibung] = useState('')
  const [bereich, setBereich] = useState(leistungModus ? (teoPaket(leistungVorauswahl)?.bereich ?? '') : '')
  const [einheit, setEinheit] = useState('')
  const einheitenHier = einheiten.filter((e) => e.objektId === objektId)
  const [dringend, setDringend] = useState(false)
  const [kontaktName, setKontaktName] = useState('')
  const [kontaktTelefon, setKontaktTelefon] = useState('')
  const [massnahme, setMassnahme] = useState('')
  const [bisWann, setBisWann] = useState('')
  const istVa = paket?.id === 'vergleichsangebote'
  const [dateien, setDateien] = useState<File[]>([])
  const [fehler, setFehler] = useState<string | null>(null)
  const [laeuft, starten] = useTransition()
  const objektName = objekte.find((o) => o.id === objektId)?.name ?? ''

  const schritte: Schritt[] = [
    ...(leistungModus ? (['leistung'] as Schritt[]) : []),
    ...(objekte.length > 1 ? (['objekt'] as Schritt[]) : []),
    ...(leistungModus ? [] : (['bereich'] as Schritt[])),
    'details',
  ]
  const nr = schritte.indexOf(schritt) + 1

  function zurueck() {
    const i = schritte.indexOf(schritt)
    if (i > 0) setSchritt(schritte[i - 1]!)
    else router.back()
  }

  function absenden() {
    setFehler(null)
    starten(async () => {
      let fotos: string[] = []
      if (dateien.length) {
        try {
          fotos = (await ladeAnfrageFotosHoch(dateien, `arbeitsplatz-${objektId}`, MAX_FOTOS)).urls
        } catch {
          setFehler('Fotos konnten nicht hochgeladen werden.')
          return
        }
      }
      const text = paket
        ? [
            `Leistung: ${paket.titel}`,
            istVa && massnahme ? `Maßnahme: ${massnahme}` : null,
            istVa && bisWann.trim() ? `Bis wann: ${bisWann.trim()}` : null,
            beschreibung.trim(),
          ]
            .filter(Boolean)
            .join('\n\n')
        : beschreibung
      const r = await vorgangAnlegen({ objektId, einheit, bereich, beschreibung: text, dringend, kontaktName, kontaktTelefon, fotos, ...(paket ? { leistung: paket.id } : {}) })
      if (!r.ok) {
        setFehler(r.fehler)
        return
      }
      router.push(fertigHref ?? (r.id ? `/arbeitsplatz/vorgaenge/${r.id}` : '/arbeitsplatz/vorgaenge'))
    })
  }

  return (
    <div className="ap-schmal ap-melden">
      <div className="ap-melden__kopf">
        <MockBtn className="ap-melden__zurueck" type="button" onClick={zurueck} aria-label="Zurück">
          <MockIcon ctx="default" n="chevron-left" size={20} />
        </MockBtn>
        <span className="ap-melden__schritt">
          Schritt {nr} von {schritte.length}
        </span>
      </div>

      {schritt === 'leistung' ? (
        <>
          <h1 className="ap-melden__frage">Welche Leistung?</h1>
          <p className="ap-melden__unter">Ohne Preisliste: Wir melden uns mit einem Angebot für Ihr Haus.</p>
          <div className="ap-melden__kacheln">
            {TEO_PAKETE.map((p) => (
              <MockBtn
                key={p.id}
                type="button"
                className={p.id === paketId ? 'ap-melden__kachel is-an' : 'ap-melden__kachel'}
                onClick={() => {
                  setPaketId(p.id)
                  setBereich(p.bereich)
                  setSchritt(objekte.length > 1 && !start ? 'objekt' : 'details')
                }}
              >
                <span className="ap-melden__icon" aria-hidden>
                  <MockIcon ctx="default" n={PAKET_TABLER[p.icon]} size={20} />
                </span>
                <span className="ap-melden__text">
                  <span className="ap-melden__label">{p.titel}</span>
                  <span className="ap-melden__hint">{p.satz}</span>
                </span>
              </MockBtn>
            ))}
          </div>
        </>
      ) : null}

      {schritt === 'objekt' ? (
        <>
          <h1 className="ap-melden__frage">Welches Haus?</h1>
          <div className="ap-melden__kacheln">
            {objekte.map((o) => (
              <MockBtn
                key={o.id}
                type="button"
                className={o.id === objektId ? 'ap-melden__kachel is-an' : 'ap-melden__kachel'}
                onClick={() => {
                  setObjektId(o.id)
                  setEinheit('')
                  setSchritt(nachObjekt)
                }}
              >
                <span className="ap-melden__icon" aria-hidden>
                  <MockIcon ctx="default" n="building" size={20} />
                </span>
                <span className="ap-melden__label">{o.name}</span>
                <MockIcon ctx="default" n="chevron-right" size={16} />
              </MockBtn>
            ))}
          </div>
        </>
      ) : null}

      {schritt === 'bereich' ? (
        <>
          <h1 className="ap-melden__frage">Was ist betroffen?</h1>
          {objektName ? <p className="ap-melden__unter">{objektName}</p> : null}
          <div className="ap-melden__kacheln">
            {MELDE_BEREICHE.filter((b) => b.id !== 'baum_notfall').map((b) => {
              const Icon = MELDE_BEREICH_ICON[b.id]
              return (
                <MockBtn
                  key={b.id}
                  type="button"
                  className={b.id === bereich ? 'ap-melden__kachel is-an' : 'ap-melden__kachel'}
                  onClick={() => {
                    setBereich(b.id)
                    setSchritt('details')
                  }}
                >
                  <span className="ap-melden__icon" aria-hidden>
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="ap-melden__text">
                    <span className="ap-melden__label">{b.label}</span>
                    <span className="ap-melden__hint">{b.hint}</span>
                  </span>
                </MockBtn>
              )
            })}
          </div>
        </>
      ) : null}

      {schritt === 'details' ? (
        <>
          <h1 className="ap-melden__frage">{istVa ? 'Vergleichsangebote anfragen' : paket ? paket.titel : 'Was ist passiert?'}</h1>
          <p className="ap-melden__unter">
            {[objektName, paket ? null : MELDE_BEREICHE.find((b) => b.id === bereich)?.label].filter(Boolean).join(' · ')}
          </p>
          {istVa ? (
            <div className="ap-va">
              <ol className="ap-va__schritte">
                {VA_SCHRITTE.map((v, i) => (
                  <li key={v.titel}>
                    <span className="ap-va__icon" aria-hidden>
                      <MockIcon ctx="default" n={v.icon} size={18} />
                    </span>
                    <span className="ap-va__nr">{i + 1}</span>
                    <b>{v.titel}</b>
                    <span>{v.text}</span>
                  </li>
                ))}
              </ol>
              <div className="ap-va__vorteile">
                <b>Ihr Vorteil</b>
                <ul>
                  {VA_VORTEILE.map((v) => (
                    <li key={v}>
                      <MockIcon ctx="default" n="check" size={16} />
                      <span>{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
          <div className="ap-melden__felder">
            {istVa ? (
              <MockField label="Welche Maßnahme?" required full>
                <MockSelect value={massnahme} onChange={(e) => setMassnahme(e.target.value)}>
                  <option value="">Bitte wählen</option>
                  {VA_MASSNAHMEN.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </MockSelect>
              </MockField>
            ) : null}
            <MockField label={istVa ? 'Was soll gemacht werden?' : paket ? 'Notiz (optional)' : 'Beschreibung'} required={!paket || istVa} full>
              <MockTextarea
                value={beschreibung}
                onChange={(e) => setBeschreibung(e.target.value)}
                rows={4}
                placeholder={
                  istVa
                    ? 'Zum Beispiel: Dach undicht über der Dachgeschosswohnung, Eindeckung von 1975, der Beirat möchte erneuern.'
                    : paket
                      ? 'Was sollen wir wissen? Zum Beispiel Termin, Zugang oder Umfang.'
                      : 'Was ist kaputt, seit wann, wo genau?'
                }
              />
            </MockField>
            {istVa ? (
              <MockField label="Bis wann brauchen Sie die Angebote?" full>
                <MockInput value={bisWann} onChange={(e) => setBisWann(e.target.value)} placeholder="Zum Beispiel: Eigentümerversammlung am 12. März" />
              </MockField>
            ) : null}
            {einheitenHier.length ? (
              <MockField label="Wohnung / Einheit" full>
                <MockSelect value={einheit} onChange={(e) => setEinheit(e.target.value)}>
                  <option value="">Allgemein / ganzes Haus</option>
                  {einheitenHier.map((e) => (
                    <option key={e.bezeichnung} value={e.bezeichnung}>
                      {e.bezeichnung}
                    </option>
                  ))}
                </MockSelect>
              </MockField>
            ) : null}
            <label className="ap-datei">
              <MockIcon ctx="default" n="photo-plus" size={18} />
              <span>{dateien.length ? `${dateien.length} Fotos ausgewählt` : 'Fotos hinzufügen'}</span>
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={(e) => setDateien(Array.from(e.target.files ?? []).slice(0, MAX_FOTOS))}
              />
            </label>
            {paket ? null : (
            <MockBtn
              type="button"
              className={dringend ? 'ap-melden__schalter is-an' : 'ap-melden__schalter'}
              role="switch"
              aria-checked={dringend}
              onClick={() => setDringend((v) => !v)}
            >
              <span className="ap-melden__label">Dringend</span>
              <span className="ap-melden__schalter-knopf" aria-hidden />
            </MockBtn>
            )}
            <div className="ap-melden__zwei">
              <MockField label="Kontakt vor Ort">
                <MockInput value={kontaktName} onChange={(e) => setKontaktName(e.target.value)} placeholder="Name" />
              </MockField>
              <MockField label="Telefon">
                <MockInput value={kontaktTelefon} onChange={(e) => setKontaktTelefon(e.target.value)} type="tel" />
              </MockField>
            </div>
          </div>
          {fehler ? (
            <div className="ap-fehler" role="alert">
              {fehler}
            </div>
          ) : null}
          <div className="ap-melden__fuss">
            <MockBtn
              kind="primary"
              type="button"
              onClick={absenden}
              disabled={laeuft || !objektId || ((!paket || istVa) && beschreibung.trim().length < 5) || (istVa && !massnahme)}
            >
              {laeuft ? 'Wird gesendet …' : istVa ? 'Vergleichsangebote anfragen' : paket ? 'Anfragen' : 'An TEO geben'}
            </MockBtn>
          </div>
        </>
      ) : null}
    </div>
  )
}
