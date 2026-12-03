'use client'

import { useCallback, useEffect, useState } from 'react'

/** Darstellung im Arbeitsplatz: System (Standard), Hell oder Dunkel — gespeichert je Gerät. */
export type Darstellung = 'system' | 'hell' | 'dunkel'

import { DARSTELLUNG_KEY } from '@/teo/arbeitsplatz/shell/darstellung-skript'

function lesen(): Darstellung {
  try {
    const v = window.localStorage.getItem(DARSTELLUNG_KEY)
    return v === 'hell' || v === 'dunkel' ? v : 'system'
  } catch {
    return 'system'
  }
}

function anwenden(d: Darstellung) {
  const dunkel = d === 'dunkel' || (d === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dunkel ? 'dark' : 'light'
}

/**
 * Setzt <html data-theme> solange der Arbeitsplatz offen ist und folgt bei „System“ dem Gerät.
 * Beim Verlassen (andere Portale ohne Dunkelmodus) wird das Attribut entfernt.
 */
export function useDarstellung(): [Darstellung, (d: Darstellung) => void] {
  const [wert, setWert] = useState<Darstellung>('system')

  useEffect(() => {
    const d = lesen()
    setWert(d)
    anwenden(d)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const folgen = () => anwenden(lesen())
    mq.addEventListener('change', folgen)
    return () => {
      mq.removeEventListener('change', folgen)
      delete document.documentElement.dataset.theme
    }
  }, [])

  const setzen = useCallback((d: Darstellung) => {
    try {
      if (d === 'system') window.localStorage.removeItem(DARSTELLUNG_KEY)
      else window.localStorage.setItem(DARSTELLUNG_KEY, d)
    } catch {
      /* privates Fenster: gilt nur bis zum Neuladen */
    }
    setWert(d)
    anwenden(d)
  }, [])

  return [wert, setzen]
}
