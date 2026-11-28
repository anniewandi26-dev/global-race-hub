import Link from "next/link";
import clsx from "clsx";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import {
  deskByFilter,
  deskImage,
  deskList,
  deskText,
  type DeskKind,
} from "@/lib/desk";
import { preferHomeRegion, regionsForHome } from "@/lib/geo-preferences";
import { HERO_IMAGE, localizeImage } from "@/lib/racing-images";
import { isRegionCode, regionLabel } from "@/lib/regions";

export default async function DeskPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; kind?: string }>;
}) {
  const { t, locale, homeRegion } = await getLocaleContext();
  const params = await searchParams;
  const region = params.region && isRegionCode(params.region) ? params.region : undefined;
  const kind =
    params.kind === "preview" || params.kind === "recap"
      ? (params.kind as DeskKind)
      : undefined;
  const regions = regionsForHome(homeRegion);

  const pieces = preferHomeRegion(deskByFilter({ region, kind }), homeRegion);
  const banner = localizeImage(
    region ? deskImage(region) : homeRegion ? deskImage(homeRegion) : HERO_IMAGE,
    t,
  );

  const kindHref = (k?: DeskKind) => {
    const q = new URLSearchParams();
    if (region) q.set("region", region);
    if (k) q.set("kind", k);
    const s = q.toString();
    return s ? `/desk?${s}` : "/desk";
  };

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={t("desk.eyebrow")}
        title={t("desk.title")}
        subtitle={t("desk.subtitle")}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <Link
            href={kindHref(undefined)}
            className={clsx(
              "rounded-full border px-3 py-1.5 text-sm",
              !kind ? "border-turf bg-turf-mid text-white" : "border-line bg-panel text-ink",
            )}
          >
            {t("desk.allKinds")}
          </Link>
          <Link
            href={kindHref("preview")}
            className={clsx(
              "rounded-full border px-3 py-1.5 text-sm",
              kind === "preview"
                ? "border-turf bg-turf-mid text-white"
                : "border-line bg-panel text-ink hover:border-turf/40",
            )}
          >
            {t("desk.preview")}
          </Link>
          <Link
            href={kindHref("recap")}
            className={clsx(
              "rounded-full border px-3 py-1.5 text-sm",
              kind === "recap"
                ? "border-turf bg-turf-mid text-white"
                : "border-line bg-panel text-ink hover:border-turf/40",
            )}
          >
            {t("desk.recap")}
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={kind ? `/desk?kind=${kind}` : "/desk"}
            className={clsx(
              "rounded-full border px-3 py-1.5 text-sm",
              !region ? "border-silk bg-silk text-white" : "border-line bg-panel text-ink",
            )}
          >
            {t("desk.allRegions")}
          </Link>
          {regions.map((r) => {
            const q = new URLSearchParams();
            q.set("region", r.code);
            if (kind) q.set("kind", kind);
            return (
              <Link
                key={r.code}
                href={`/desk?${q.toString()}`}
                className={clsx(
                  "rounded-full border px-3 py-1.5 text-sm",
                  region === r.code
                    ? "border-silk bg-silk text-white"
                    : "border-line bg-panel text-ink hover:border-silk/40",
                )}
              >
                {r.flag} {r.label}
              </Link>
            );
          })}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {pieces.map((piece) => {
            const image = localizeImage(deskImage(piece.region), t);
            const title = deskText(piece.title, locale);
            const excerpt = deskText(piece.excerpt, locale);
            const bullets = deskList(piece.bullets, locale);
            return (
              <Link
                key={piece.slug}
                href={`/desk/${piece.slug}`}
                className="group overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-turf/30 hover:shadow-lg hover:shadow-turf/5"
              >
                <RacePhoto image={image} alt={image.alt} className="aspect-[16/10]" sizes="420px" />
                <div className="border-t-2 border-gold p-5">
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {regionLabel(piece.region)} · {piece.date} ·{" "}
                    {piece.kind === "preview" ? t("desk.preview") : t("desk.recap")}
                  </p>
                  <h2 className="mt-2 font-display text-2xl leading-snug text-ink group-hover:text-turf">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm text-ink-muted">{excerpt}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-ink">
                    {bullets.slice(0, 3).map((b) => (
                      <li key={b} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-sm font-medium text-silk">
                    {t("desk.readMore")} →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        {pieces.length === 0 && (
          <p className="mt-12 text-center text-ink-muted">{t("desk.empty")}</p>
        )}
      </div>
    </div>
  );
}
