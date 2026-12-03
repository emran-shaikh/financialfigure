"use client";

import { useEffect, useRef } from "react";
import { useConsent } from "@/lib/consent";
import { SITE } from "@/lib/site";

const CLIENT_ID = SITE.adsenseClient;

interface AdSlotProps {
  /** The AdSense ad unit slot id (data-ad-slot). */
  slotId?: string;
  /** Reserved height in pixels. Keeps Cumulative Layout Shift at zero. */
  minHeight?: number;
  /** AdSense format attribute. */
  format?: string;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * A layout-stable advertising slot.
 *
 * Rules enforced here:
 *  - Nothing renders at all when NEXT_PUBLIC_ADSENSE_CLIENT is unset.
 *  - Ad units render by default (opt-out model) so ads serve on first visit and
 *    Google can verify the site; choosing "Essential only" sets
 *    `advertising: false`, which removes every ad unit.
 *  - Space is reserved with min-height before the ad loads, so the ad can never
 *    push content down (protects CLS and the Lighthouse score).
 */
export default function AdSlot({ slotId, minHeight = 280, format = "auto", className = "" }: AdSlotProps) {
  const consent = useConsent();
  const pushed = useRef(false);

  // AdSense requires numeric data-ad-slot IDs for manual ad units.
  // Non-numeric semantic names fall back to Auto Ads (no empty placeholder boxes or 400 errors).
  const numericSlotId = slotId && /^\d+$/.test(slotId) ? slotId : undefined;
  const allowed = Boolean(CLIENT_ID) && Boolean(numericSlotId) && consent.advertising;

  useEffect(() => {
    if (!allowed || pushed.current) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      /* AdSense throws if the script has not loaded yet; it retries on the next render. */
    }
  }, [allowed]);

  if (!allowed) return null;

  return (
    <div className={`my-8 ${className}`} style={{ minHeight }} data-ad-slot={numericSlotId}>
      <span className="sr-only">Advertisement</span>
      <ins
        className="adsbygoogle block"
        style={{ display: "block", minHeight }}
        data-ad-client={CLIENT_ID}
        data-ad-slot={numericSlotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
