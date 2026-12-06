import { MAIL_COLORS } from "@/lib/tokens/mail-colors";
/**
 * Einheitliche Bärenwald-Mail-Hülle (wie Kunden-Bestätigung / CRM mailHtmlBase):
 * Logo + Markenname, Begrüßung im Body, Team-Gruß, Footer.
 */
import { SITE_CONFIG } from "@/lib/config";
import { MAIL_LOGO_URL_GREEN } from "@/lib/email/mail-logo-inline";
import { istTeo, MARKE, markenProfilMailHtml } from "@/lib/marke";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escAttr(s: string): string {
  return esc(s).replace(/'/g, "&#39;");
}

function phoneDisplay(): string {
  const p = SITE_CONFIG.phone.replace(/\s/g, "");
  if (p.length === 11 && p.startsWith("0")) {
    return `${p.slice(0, 3)} ${p.slice(3, 7)} ${p.slice(7)}`;
  }
  return SITE_CONFIG.phone;
}

/** Immer Prod-Host — nicht SITE_CONFIG.url (Staging/Preview). */
const LOGO_MARK_URL = MAIL_LOGO_URL_GREEN;
const FOOTER_DOMAIN = MARKE.websiteHost;

export type StandardMailAnrede = "du" | "sie";

export function mailTeamGrussHtml(anrede: StandardMailAnrede = "sie"): string {
  return anrede === "du"
    ? `Viele Grüße<br/><strong>Dein ${MARKE.name} Team</strong>`
    : `Mit freundlichen Grüßen<br/><strong>Ihr ${MARKE.name} Team</strong>`;
}

export function mailBegruessungHtml(
  anrede: StandardMailAnrede,
  name?: string | null
): string {
  const n = (name ?? "").trim();
  if (anrede === "du") {
    const vorname = n ? n.split(/\s+/)[0]! : "";
    return vorname ? `Hallo ${esc(vorname)},` : "Hallo,";
  }
  return n ? `Guten Tag ${esc(n)},` : "Guten Tag,";
}

const TEO_SCHRIFT = "Manrope,'Helvetica Neue',Arial,Helvetica,sans-serif";

export function mailPrimaryButtonHtml(label: string, href: string): string {
  if (istTeo) {
    return `<p style="margin:20px 0 8px;"><a href="${escAttr(href)}" style="display:inline-block;background:#0B1F3A;color:#FFFFFF;text-decoration:none;padding:12px 26px;border-radius:999px;font-weight:600;font-size:15px;font-family:${TEO_SCHRIFT};">${esc(label)}</a></p>`;
  }
  return `<p style="margin:20px 0 8px;"><a href="${escAttr(href)}" style="display:inline-block;background:${MAIL_COLORS.primary};color:${MAIL_COLORS.white};text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">${esc(label)}</a></p>`;
}

export type BuildStandardMailOpts = {
  /** Unsichtbarer Preheader */
  preheader?: string;
  /** HTML-Inhalt (Begrüßung, Text, CTA — ohne äußere Hülle) */
  bodyHtml: string;
  /** Footer-Disclaimer unter Firma/Tel */
  disclaimer?: string | null;
  /** Footer-Zusatzzeile statt Standard „Bärenwald München · …“ */
  footerNote?: string | null;
};

/** Weiße Standard-Hülle: Logo · Inhalt · Footer (kein dunkler Header-Balken). */
export function buildStandardMailHtml(opts: BuildStandardMailOpts): string {
  const pre = opts.preheader?.trim()
    ? `<div style="display:none;max-height:0;overflow:hidden;">${esc(opts.preheader.trim())}</div>`
    : "";
  const siteUrl = escAttr(SITE_CONFIG.url);
  const phoneTxt = esc(phoneDisplay());
  // „Sie erhalten diese Mail, weil …“ wird nicht mehr angezeigt (wie im CRM)
  const disclaimer = "";
  const footerMain = opts.footerNote?.trim()
    ? `<p style="margin:0;font-size:12px;color:${MAIL_COLORS.gray400};line-height:1.6;">${esc(opts.footerNote.trim())}</p>`
    : `<p style="margin:0;font-size:12px;color:${MAIL_COLORS.gray400};line-height:1.6;">
      ${MARKE.nameLang} ·
      <a href="${siteUrl}" style="color:${MAIL_COLORS.gray400};text-decoration:none;">${esc(FOOTER_DOMAIN)}</a>
      · ${phoneTxt}
    </p>`;

  if (istTeo) {
    return teoMailHuelle({ pre, bodyHtml: opts.bodyHtml, footerMain, disclaimer });
  }

  return `<!DOCTYPE html>
<html lang="de" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<meta name="color-scheme" content="light"/>
<meta name="supported-color-schemes" content="light"/>
</head>
<body style="margin:0;padding:0;background:${MAIL_COLORS.white};font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;color-scheme:light;">
${pre}
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${MAIL_COLORS.white};">
<tr><td align="center" style="padding:32px 16px;background:${MAIL_COLORS.white};">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:580px;width:100%;background:${MAIL_COLORS.white};">

<tr>
  <td style="padding:0 0 24px;border-bottom:1px solid ${MAIL_COLORS.gray200};">
    <table cellpadding="0" cellspacing="0" role="presentation">
    <tr>
      <td style="padding-right:10px;vertical-align:middle;">
        <img src="${escAttr(LOGO_MARK_URL)}" width="36" height="36" alt="${MARKE.name}" style="display:block;width:36px;height:36px;border:0;"/>
      </td>
      <td style="vertical-align:middle;font-size:20px;font-weight:700;color:${MAIL_COLORS.primaryDk};letter-spacing:-0.02em;line-height:1;">
        ${MARKE.name}
      </td>
    </tr>
    </table>
  </td>
</tr>

<tr>
  <td style="padding:32px 0 24px;background:${MAIL_COLORS.white};">
    ${opts.bodyHtml}
  </td>
</tr>

<tr>
  <td style="padding:20px 0 0;border-top:1px solid ${MAIL_COLORS.gray200};background:${MAIL_COLORS.white};">
    ${footerMain}
    ${disclaimer}
  </td>
</tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}


/** Servus TEO: wie CRM — heller Grund, weiße Karte mit runden Ecken, Wortmarke, ruhiger Fuß. */
/** Wortmarke als Text — erscheint auch, wenn das Mail-Programm Bilder blockiert. */
const TEO_WORTMARKE_SCHRIFT = "Manrope,'Helvetica Neue',Arial,Helvetica,sans-serif"

function teoMailHuelle(o: { pre: string; bodyHtml: string; footerMain: string; disclaimer: string }): string {
  const grund = "#F7F9FC";
  return `<!DOCTYPE html>
<html lang="de" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<meta name="color-scheme" content="light"/>
<meta name="supported-color-schemes" content="light"/>
</head>
<body style="margin:0;padding:0;background:${grund};font-family:${TEO_SCHRIFT};-webkit-text-size-adjust:100%;color-scheme:light;">
${o.pre}
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${grund};">
<tr><td align="center" style="padding:32px 12px;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:580px;width:100%;">
<tr><td style="padding:0 8px 20px;">
  <span style="font-size:28px;font-weight:800;color:#0B1F3A;letter-spacing:-0.03em;line-height:1;font-family:${TEO_WORTMARKE_SCHRIFT};">teo<span style="color:#E8A317;">.</span></span>
</td></tr>
<tr><td style="background:#FFFFFF;border:1px solid #E6EBF2;border-radius:16px;padding:32px 28px;font-size:15px;color:#3B4A5E;line-height:1.65;font-family:${TEO_SCHRIFT};">
  ${o.bodyHtml}
</td></tr>
<tr><td style="padding:20px 8px 0;font-family:${TEO_SCHRIFT};">
  ${o.footerMain}
  ${markenProfilMailHtml()}
  ${o.disclaimer}
  <p style="margin:12px 0 0;line-height:0;"><span style="display:inline-block;width:6px;height:6px;border-radius:3px;background:#E8A317;"></span></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
