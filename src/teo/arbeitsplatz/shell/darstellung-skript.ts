/** Speicher-Schlüssel der Darstellung (System/Hell/Dunkel) im Arbeitsplatz */
export const DARSTELLUNG_KEY = 'teo-darstellung'

/** Läuft vor dem ersten Zeichnen (kein heller Blitz beim Laden im Dunkelmodus). */
export const DARSTELLUNG_SKRIPT = `(function(){try{var v=localStorage.getItem('${DARSTELLUNG_KEY}');var d=v==='dunkel'||(v!=='hell'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}})()`
