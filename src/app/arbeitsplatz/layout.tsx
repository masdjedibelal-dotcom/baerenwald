import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import '@/teo/arbeitsplatz/kit/tokens.css'
import '@/teo/arbeitsplatz/kit/crm.css'
import '@/teo/arbeitsplatz/kit/utilities.css'
import '@/teo/arbeitsplatz/arbeitsplatz.css'
import '@/teo/website-look.css'
import '@/teo/arbeitslook.css'
import '@/teo/arbeitsplatz/darstellung.css'

import { Inter } from 'next/font/google'

import { istTeo } from '@/lib/marke'
import { createClient } from '@/lib/supabase/server'
import { ladeApKontext } from '@/teo/arbeitsplatz/kontext'
import { darf } from '@/teo/arbeitsplatz/rechte'
import { ApShell, type ApCta, type ApNavPunkt } from '@/teo/arbeitsplatz/shell/ApShell'
import { DARSTELLUNG_SKRIPT } from '@/teo/arbeitsplatz/shell/darstellung-skript'

/** Arbeits-Look wie im CRM: Inter (Website und MeinTEO bleiben bei Manrope) */
const apSchrift = Inter({ subsets: ['latin'], variable: '--font-teo-app', display: 'swap' })

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { template: '%s | Servus TEO', default: 'Arbeitsplatz | Servus TEO' },
  robots: { index: false, follow: false },
}

export default async function ArbeitsplatzLayout({ children }: { children: React.ReactNode }) {
  if (!istTeo) notFound()
  const kontext = await ladeApKontext()
  if (!kontext) {
    // Eingeloggt, aber kein Zugang (z. B. Arbeitsplatz für die Verwaltung aus) → /portal zeigt den Hinweis; sonst Login
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    redirect(user ? '/portal' : '/portal/login?next=/arbeitsplatz')
  }
  const { person, org } = kontext
  // Team und Eigentümer haben eigene Oberflächen
  if (!darf(person, 'arbeitsplatz')) redirect('/portal')

  const nav: ApNavPunkt[] = [
    { href: '/arbeitsplatz', label: 'Start', icon: 'layout-dashboard' },
    { href: '/arbeitsplatz/vorgaenge', label: 'Vorgänge', icon: 'clipboard-list' },
    { href: '/arbeitsplatz/objekte', label: 'Objekte', icon: 'building' },
    { href: '/arbeitsplatz/plaene', label: 'Pläne', icon: 'checklist' },
    ...(darf(person, 'team.verwalten') ? [{ href: '/arbeitsplatz/team', label: 'Team', icon: 'users' }] : []),
  ]

  // „+“ oben rechts: Popover mit allem, was man anlegen kann (überall gleich)
  const ctas: ApCta[] = [
    ...(darf(person, 'vorgang.anlegen') ? [{ label: 'Neue Anfrage', href: '/arbeitsplatz/vorgaenge/neu', icon: 'message' }] : []),
    ...(darf(person, 'vorgang.anlegen') ? [{ label: 'Leistung anfragen', href: '/arbeitsplatz/vorgaenge/neu?art=leistung', icon: 'clipboard-check' }] : []),
    ...(darf(person, 'objekte.bearbeiten') ? [{ label: 'Objekt', href: '/arbeitsplatz/objekte?neu=1', icon: 'building' }] : []),
    ...(darf(person, 'plaene.verwalten') ? [{ label: 'Plan', href: '/arbeitsplatz/plaene?neu=1', icon: 'checklist' }] : []),
    ...(darf(person, 'team.verwalten') ? [{ label: 'Person einladen', href: '/arbeitsplatz/team?neu=1', icon: 'user-plus' }] : []),
  ]

  return (
    <>
    {/* Darstellung (System/Hell/Dunkel) vor dem ersten Zeichnen setzen */}
    <script dangerouslySetInnerHTML={{ __html: DARSTELLUNG_SKRIPT }} />
    {/* Schrift auch für Blätter und Menüs, die außerhalb der Hülle liegen */}
    <style dangerouslySetInnerHTML={{ __html: `:root{--font-teo-app:${apSchrift.style.fontFamily}}` }} />
    <ApShell
      ctas={ctas}
      orgName={org.name}
      personName={person.name}
      personEmail={person.email}
      nav={nav}
      zeigeEinstellungen={darf(person, 'einstellungen')}
    >
      {children}
    </ApShell>
    </>
  )
}
