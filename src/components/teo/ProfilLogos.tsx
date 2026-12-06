import { MARKE, PROFIL_NAME } from "@/lib/marke";
import { cn } from "@/lib/utils";

/** Logos der öffentlichen Profile (Google, Instagram, Facebook, LinkedIn) mit Link; leer ohne Profile. */
export function ProfilLogos({ className, size = 20 }: { className?: string; size?: number }) {
  if (!MARKE.profile.length) return null;
  return (
    <nav className={cn("profil-logos", className)} aria-label="Servus TEO in sozialen Netzwerken">
      {MARKE.profile.map((p) => (
        <a
          key={p.plattform}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${MARKE.nameLang} auf ${PROFIL_NAME[p.plattform]}`}
          title={PROFIL_NAME[p.plattform]}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/brand/social/${p.plattform}.svg`} width={size} height={size} alt="" />
        </a>
      ))}
    </nav>
  );
}
