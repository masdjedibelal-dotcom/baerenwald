import { localBusinessSchema, teoLocalBusinessSchema } from "@/lib/schema";
import { TEO_LEISTUNGEN } from "@/teo/leistungen/leistungen";

/** HomeAndConstructionBusiness — siteweit im Root-Layout */
export function JsonLdLocalBusiness() {
  const json = JSON.stringify(localBusinessSchema());
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

/** Servus TEO: Firmenangaben für Google — siteweit im Root-Layout */
export function JsonLdTeoBusiness() {
  const json = JSON.stringify(teoLocalBusinessSchema(TEO_LEISTUNGEN.map((l) => l.name)));
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
