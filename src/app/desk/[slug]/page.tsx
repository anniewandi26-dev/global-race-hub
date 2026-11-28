import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import { deskByFilter, deskImage, deskList, deskText, getDeskPiece } from "@/lib/desk";
import { localizeImage } from "@/lib/racing-images";
import { regionLabel } from "@/lib/regions";

export default async function DeskArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const piece = getDeskPiece(slug);
  if (!piece) notFound();

  const { t, locale } = await getLocaleContext();
  const banner = localizeImage(deskImage(piece.region), t);
  const title = deskText(piece.title, locale);
  const excerpt = deskText(piece.excerpt, locale);
  const bullets = deskList(piece.bullets, locale);
  const body = deskList(piece.body, locale);
  const related = deskByFilter({ region: piece.region })
    .filter((p) => p.slug !== piece.slug)
    .slice(0, 3);

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={`${regionLabel(piece.region)} · ${piece.kind === "preview" ? t("desk.preview") : t("desk.recap")}`}
        title={title}
        subtitle={excerpt}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/desk"
            className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-ink hover:border-turf/40"
          >
            ← {t("desk.back")}
          </Link>
          <Link
            href={`/desk?region=${piece.region}`}
            className="rounded-full bg-turf-mid px-4 py-2 text-sm font-medium text-white hover:bg-turf-mid"
          >
            {t("desk.regionDesk", { region: regionLabel(piece.region) })}
          </Link>
          <Link
            href="/calendar"
            className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-ink hover:border-turf/40"
          >
            {t("nav.calendar")}
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <article>
            <p className="text-sm text-ink-muted">
              {piece.course} · {piece.date}
            </p>
            <h2 className="mt-6 font-display text-2xl text-turf">{t("desk.takeaways")}</h2>
            <ul className="mt-4 space-y-3">
              {bullets.map((b) => (
                <li
                  key={b}
                  className="flex gap-3 rounded-2xl border border-line bg-panel px-4 py-3 text-[17px] leading-7 text-ink"
                >
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-gold" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 space-y-4 text-[17px] leading-8 text-ink">
              {body.map((para) => (
                <p key={para.slice(0, 40)}>{para}</p>
              ))}
            </div>
          </article>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-line bg-panel p-5">
              <h3 className="font-display text-xl text-turf">{t("desk.related")}</h3>
              <ul className="mt-4 space-y-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/desk/${r.slug}`} className="block hover:text-turf">
                      <p className="text-xs uppercase tracking-wide text-ink-muted">
                        {r.kind === "preview" ? t("desk.preview") : t("desk.recap")} · {r.date}
                      </p>
                      <p className="mt-1 font-medium text-ink">
                        {deskText(r.title, locale)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href={`/races?region=${piece.region}`}
              className="block rounded-2xl bg-turf-mid px-5 py-4 text-center text-sm font-medium text-white hover:bg-turf-mid"
            >
              {t("region.viewCards", { region: regionLabel(piece.region) })}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
