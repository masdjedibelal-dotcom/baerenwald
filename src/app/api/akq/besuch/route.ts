import { NextResponse } from "next/server";

import { getClientIp } from "@/lib/request-ip";
import { istTeo } from "@/lib/marke";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";

/**
 * Servus TEO: Besuch über den persönlichen Link einer Akquise-Mail (?t=<token>).
 * Ohne Einwilligung nur „Besuch“ (Zeitpunkt). Dauer, Scrolltiefe und gelesene Abschnitte
 * sendet die Seite nur mit Statistik-Einwilligung. Keine Cookies, keine IP gespeichert.
 * Schutz: Token nicht erratbar (12 Zeichen), Rate-Limit je IP, Werte gedeckelt.
 */
const TOKEN = /^[A-Za-z0-9_-]{8,24}$/;
const BOT = /bot|crawl|spider|preview|headless|scan|proofpoint|mimecast|barracuda|safelinks|python|curl|wget/i;
const ABSCHNITT = /^[a-z0-9-]{2,30}$/;

type Body = {
  t?: string;
  besuch?: string;
  seite?: string;
  einwilligung?: boolean;
  sekunden?: number;
  scroll?: number;
  abschnitte?: string[];
};

export async function POST(req: Request) {
  if (!istTeo || !isSupabaseConfigured()) return new NextResponse(null, { status: 204 });
  const rl = checkRateLimit(getClientIp(req), 120, 60 * 60 * 1000, "akq-besuch");
  if (!rl.allowed) return new NextResponse(null, { status: 429 });
  if (BOT.test(req.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });

  let b: Body;
  try {
    b = (await req.json()) as Body;
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (!b.t || !TOKEN.test(b.t)) return new NextResponse(null, { status: 204 });

  const { data: v, error } = await supabaseAdmin.from("akquise_verwaltungen").select("id, web_besuche").eq("web_token", b.t).maybeSingle();
  if (error) console.error("[akq-besuch] Verwaltung:", error.message);
  if (!v) return new NextResponse(null, { status: 204 });
  const verwaltungId = (v as { id: string }).id;
  const seite = typeof b.seite === "string" ? b.seite.slice(0, 80) : "/";
  const jetzt = new Date().toISOString();

  // Neuer Besuch
  if (!b.besuch) {
    // Mail-Scanner rufen kurz nach der Zustellung alle Links fast gleichzeitig auf (Klick-Bündel).
    // Ein Besuch bis 5 Min. danach ohne echten Klick ist dann der Scanner, kein Mensch.
    const { data: kl } = await supabaseAdmin
      .from("akquise_mail_ereignisse")
      .select("zeit, link, automatisch")
      .eq("verwaltung_id", verwaltungId)
      .eq("typ", "klick")
      .gte("zeit", new Date(Date.now() - 5 * 60 * 1000).toISOString());
    const klicks = (kl ?? []) as Array<{ zeit: string; link: string | null; automatisch: boolean }>;
    const buendel = (k: { zeit: string; link: string | null }) =>
      klicks.some((x) => x !== k && x.link !== k.link && Math.abs(Date.parse(x.zeit) - Date.parse(k.zeit)) < 3000);
    const auto = klicks.filter((k) => k.automatisch || buendel(k));
    const automatisch = auto.length > 0 && auto.length === klicks.length;
    const { data: neu, error: e1 } = await supabaseAdmin
      .from("akquise_web_besuche")
      .insert({ verwaltung_id: verwaltungId, seiten: [seite], mit_einwilligung: Boolean(b.einwilligung), automatisch })
      .select("id")
      .single();
    if (e1) console.error("[akq-besuch] neu:", e1.message);
    if (!automatisch) {
      const { error: e2 } = await supabaseAdmin
        .from("akquise_verwaltungen")
        .update({ web_besuche: ((v as { web_besuche: number }).web_besuche ?? 0) + 1, web_zuletzt: jetzt, interesse_zuletzt: jetzt })
        .eq("id", verwaltungId);
      if (e2) console.error("[akq-besuch] zähler:", e2.message);
    }
    return NextResponse.json({ besuch: (neu as { id: string } | null)?.id ?? null });
  }

  // Fortsetzung (nur mit Einwilligung: Dauer, Scrolltiefe, Abschnitte)
  const { data: alt, error: e3 } = await supabaseAdmin
    .from("akquise_web_besuche")
    .select("id, sekunden, scroll_max, abschnitte, seiten")
    .eq("id", b.besuch)
    .eq("verwaltung_id", verwaltungId)
    .maybeSingle();
  if (e3) console.error("[akq-besuch] laden:", e3.message);
  if (!alt) return new NextResponse(null, { status: 204 });
  const a = alt as { sekunden: number; scroll_max: number; abschnitte: string[]; seiten: string[] };
  const patch: Record<string, unknown> = {
    zuletzt: jetzt,
    seiten: Array.from(new Set([...a.seiten, seite])).slice(0, 20),
  };
  if (b.einwilligung) {
    patch.mit_einwilligung = true;
    patch.sekunden = Math.min(a.sekunden + Math.max(0, Math.min(Number(b.sekunden) || 0, 20)), 3600);
    patch.scroll_max = Math.max(a.scroll_max, Math.max(0, Math.min(Math.round(Number(b.scroll) || 0), 100)));
    const neu = (Array.isArray(b.abschnitte) ? b.abschnitte : []).filter((x) => typeof x === "string" && ABSCHNITT.test(x));
    patch.abschnitte = Array.from(new Set([...a.abschnitte, ...neu])).slice(0, 30);
  }
  const { error: e4 } = await supabaseAdmin.from("akquise_web_besuche").update(patch).eq("id", b.besuch);
  if (e4) console.error("[akq-besuch] update:", e4.message);

  // Summen an der Verwaltung
  const { data: alle } = await supabaseAdmin
    .from("akquise_web_besuche")
    .select("sekunden, scroll_max, abschnitte")
    .eq("verwaltung_id", verwaltungId)
    .eq("automatisch", false);
  const liste = (alle ?? []) as Array<{ sekunden: number; scroll_max: number; abschnitte: string[] }>;
  const { error: e5 } = await supabaseAdmin
    .from("akquise_verwaltungen")
    .update({
      web_sekunden: liste.reduce((n, x) => n + x.sekunden, 0),
      web_scroll_max: liste.reduce((n, x) => Math.max(n, x.scroll_max), 0),
      web_abschnitte: Array.from(new Set(liste.flatMap((x) => x.abschnitte))),
      web_zuletzt: jetzt,
      interesse_zuletzt: jetzt,
    })
    .eq("id", verwaltungId);
  if (e5) console.error("[akq-besuch] summen:", e5.message);
  return new NextResponse(null, { status: 204 });
}
