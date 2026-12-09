"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { useCookieConsent } from "@/components/consent/CookieConsentContext";
import { capturePostHogEvent } from "@/lib/consent/posthog-client";

/**
 * Servus TEO: welche Abschnitte gelesen werden (alle Besucher, nur mit Statistik-Einwilligung).
 * Ein Abschnitt zählt, wenn er ≥ 40 % sichtbar ist und 2 s im Blick bleibt – einmal je Seitenaufruf.
 */
export function TeoAbschnittMessung() {
  const { statisticsEnabled } = useCookieConsent();
  const pathname = usePathname();

  useEffect(() => {
    if (!statisticsEnabled) return;
    const gesehen = new Set<string>();
    const timer = new Map<Element, number>();
    const io = new IntersectionObserver(
      (eintraege) => {
        for (const e of eintraege) {
          const id = (e.target as HTMLElement).id;
          if (e.isIntersecting && !gesehen.has(id) && !timer.has(e.target)) {
            timer.set(
              e.target,
              window.setTimeout(() => {
                gesehen.add(id);
                capturePostHogEvent("teo_abschnitt_gesehen", { abschnitt: id, seite: pathname });
              }, 2000)
            );
          } else if (!e.isIntersecting) {
            window.clearTimeout(timer.get(e.target));
            timer.delete(e.target);
          }
        }
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
    return () => {
      io.disconnect();
      timer.forEach((x) => window.clearTimeout(x));
    };
  }, [statisticsEnabled, pathname]);

  return null;
}
