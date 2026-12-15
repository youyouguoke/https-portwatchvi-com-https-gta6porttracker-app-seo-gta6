"use client";

import { siteConfig, isPreviewDeployment } from "@/lib/site-config";
import type { SiteConfig } from "@/lib/site-config";

type Ads = NonNullable<SiteConfig["ads"]>;

type Banner = { format: string; id: string; slot: string };

const BANNERS: Banner[] = [
  { format: "banner_728x90", id: "adsterra-728x90", slot: "ad-slot-728x90" },
  { format: "banner_320x50", id: "adsterra-320x50", slot: "ad-slot-320x50" },
  { format: "banner_300x250", id: "adsterra-300x250", slot: "ad-slot-300x250" },
];

/** The banner zones with a loader configured (config order: 728x90, 320x50,
 * 300x250): container id, Adsterra format, zone key and script URL. */
type BannerAds = {
  banner728Key?: string; banner728ScriptUrl?: string;
  banner320Key?: string; banner320ScriptUrl?: string;
  banner300Key?: string; banner300ScriptUrl?: string;
};

/** The banner zones that have a loader configured: container id, zone key and script. */
export function adBanners(ads: BannerAds | undefined) {
  const out: { id: string; format: string; zoneKey?: string; scriptUrl: string }[] = [];
  if (ads?.banner728ScriptUrl) out.push({ id: "adsterra-728x90", format: "banner_728x90", zoneKey: ads.banner728Key, scriptUrl: ads.banner728ScriptUrl });
  if (ads?.banner320ScriptUrl) out.push({ id: "adsterra-320x50", format: "banner_320x50", zoneKey: ads.banner320Key, scriptUrl: ads.banner320ScriptUrl });
  if (ads?.banner300ScriptUrl) out.push({ id: "adsterra-300x250", format: "banner_300x250", zoneKey: ads.banner300Key, scriptUrl: ads.banner300ScriptUrl });
  return out;
}

export function AdSlots() {
  const ads = (siteConfig as SiteConfig & { ads?: Partial<Ads> }).ads;
  if (isPreviewDeployment() || !ads) return null;
  const banners = adBanners(ads);
  const smartlinkUrl = ads.smartlinkUrl;
  if (banners.length === 0 && !smartlinkUrl) return null;
  return (
    <div className="ad-slots" data-ad-slots="">
      {banners.map((banner) => (
        <div
            key={banner.id}
            role="group"
            className={`ad-slot ${BANNERS.find((b) => b.id === banner.id)?.slot ?? ""}`}
            id={banner.id}
            data-ad-format={banner.format}
            aria-label="Advertisement"
          >
            {banner.zoneKey ? <div id={banner.zoneKey} className="ad-zone" /> : null}
          </div>
      ))}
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
