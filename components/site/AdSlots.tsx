"use client";

import { siteConfig, isPreviewDeployment } from "@/lib/site-config";
import type { SiteConfig } from "@/lib/site-config";

type Ads = NonNullable<SiteConfig["ads"]>;

/**
 * The owner's in-page ad placements (orq_rshi96a10d: a 728x90 banner somewhere
 * in the page body; orq_rpvtp781uk: an Adsterra Smartlink as a standard
 * hyperlink). Each renders once per page and only once the owner's zone is in
 * lib/site-config.json; the banner's loader script is appended by
 * AnalyticsTags once this container exists.
 */
export function AdSlots() {
  const ads = (siteConfig as SiteConfig & { ads?: Partial<Ads> }).ads;
  if (isPreviewDeployment() || !ads) return null;
  const showBanner = Boolean(ads.banner728ScriptUrl);
  const smartlinkUrl = ads.smartlinkUrl;
  if (!showBanner && !smartlinkUrl) return null;
  return (
    <div className="ad-slots" data-ad-slots="">
      {showBanner ? (
        <div role="group"
          className="ad-slot ad-slot-728x90"
          id="adsterra-728x90"
          data-ad-format="banner_728x90"
          aria-label="Advertisement"
        />
      ) : null}
      {smartlinkUrl ? (
        <p className="ad-slot ad-slot-smartlink">
          <a
            href={smartlinkUrl}
            className="quiet-link"
            rel="sponsored nofollow noopener"
            target="_blank"
          >
            Sponsored link
          </a>
        </p>
      ) : null}
    </div>
  );
}

export default AdSlots;
