import { NextResponse } from "next/server";
import { Resend } from "resend";

import { BRIEF_AKTION, BRIEF_CODES } from "@/lib/brief-codes";
import { SITE_CONFIG } from "@/lib/config";
import { sendBrandedMail } from "@/lib/email/send-branded-mail";
import { istTeo, MARKE } from "@/lib/marke";

/** Link-Vorschauen und Crawler lösen keine Scan-Meldung aus. */
const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|slack|telegram|discord|curl|wget|python|headless/i;

/**
 * Servus TEO: Ziel der QR-Codes auf den Briefen (servus-teo.de/v/<code>).
 * Meldet den Scan per Mail an uns (ohne Cookies, ohne Daten des Besuchers) und leitet auf /verwaltung weiter.
 * Die Quelle „Brief Nr.“ steht in den UTM-Parametern; Pixel/Analytics lesen sie nur nach Einwilligung.
 */
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const ziel = new URL("/verwaltung", req.url);
  if (!istTeo) return NextResponse.redirect(new URL("/", req.url), 302);

  const nr = BRIEF_CODES[code.toLowerCase()];
  ziel.searchParams.set("utm_source", "brief");
  ziel.searchParams.set("utm_medium", "qr");
  ziel.searchParams.set("utm_campaign", BRIEF_AKTION);
  if (nr) ziel.searchParams.set("utm_content", `brief-${nr}`);

  const ua = req.headers.get("user-agent") ?? "";
  const resendKey = process.env.RESEND_API_KEY;
  const an = process.env.INTERN_EMAIL?.trim() || SITE_CONFIG.email?.trim();
  if (nr && resendKey && an && !BOT.test(ua)) {
    const zeit = new Date().toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });
    try {
      await sendBrandedMail(new Resend(resendKey), {
        from: process.env.RESEND_FROM_SYSTEM ?? `System <system@${MARKE.websiteHost}>`,
        to: an,
        subject: `Brief gescannt: Nr. ${nr}`,
        html: `<p>Der QR-Code auf <b>Brief Nr. ${nr}</b> wurde am ${zeit} gescannt.</p>
<p>Welche Verwaltung das ist, steht in der Akquise-Liste in der Spalte „Brief Nr.“. Ein guter Moment für den Nachfass-Anruf.</p>`,
      });
    } catch (e) {
      console.error("[brief-scan] Mail:", e);
    }
  }

  return NextResponse.redirect(ziel, 302);
}
