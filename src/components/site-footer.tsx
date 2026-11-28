import { BRAND_NAME } from "@/lib/brand";

/** Compact mobile footer — primary nav lives in the bottom tab bar. */
export async function SiteFooter() {
  return (
    <footer className="border-t border-line bg-turf-deep px-4 pb-3 pt-5 text-foam">
      <p className="font-display text-lg font-semibold tracking-tight">{BRAND_NAME}</p>
    </footer>
  );
}
