"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import {
  ladeMarketingTags,
  marketingSeitenaufruf,
} from "@/lib/marketing-tags/client";

/** Lädt Werbe-Tags nach Einwilligung und meldet jeden Seitenwechsel. */
export function MarketingTags({ aktiv }: { aktiv: boolean }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search?.toString() ?? "";

  useEffect(() => {
    if (!aktiv) return;
    if (ladeMarketingTags()) marketingSeitenaufruf();
  }, [aktiv, pathname, query]);

  return null;
}
