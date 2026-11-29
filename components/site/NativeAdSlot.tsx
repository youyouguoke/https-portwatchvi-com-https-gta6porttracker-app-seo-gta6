import { siteConfig } from "@/lib/site-config";

/**
 * The owner's Adsterra native banner unit (owner request orq_r6ziz9m9wz):
 * exactly one instance per page, after the page's main content and before the
 * footer. The muted "Advertisement" label and the top rule keep the slot
 * visibly separate from site content, so an ad is never mistaken for one.
 *
 * Why the loader is rendered WITHOUT `async` here: React 19 treats a JSX
 * <script async> as an async *resource* — it hoists the tag into <head> during
 * serialization and manages it separately during hydration, which recovers
 * with error #418 on every page load. Without `async` the loader is a plain
 * in-place element that React hydrates by type, so hydration stays silent.
 * scripts/inject-adsterra.mjs (postbuild) then swaps the served bytes for the
 * exact owner-specified form (`async` first, Adsterra's documented attribute
 * order) directly before the container div, at the same position — a single
 * extra attribute on an already-claimed element is not diffed by hydration.
 */
export function NativeAdSlot() {
  const native = siteConfig.ads?.nativeBanner;
  if (!native?.scriptSrc || !native.containerId) {
    return null;
  }
  return (
    <aside className="ad-slot" aria-label="Advertisement">
      <div className="container ad-slot-inner">
        <p className="ad-label">Advertisement</p>
        <script
          fetchPriority="high"
          data-cfasync="false"
          src={native.scriptSrc}
          suppressHydrationWarning
        />
        <div id={native.containerId} />
      </div>
    </aside>
  );
}
