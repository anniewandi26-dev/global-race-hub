import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import { getJockey, jockeyImage, jockeyPortrait, jockeysByRegion } from "@/lib/jockeys";
import { localizeImage } from "@/lib/racing-images";
import { regionLabel } from "@/lib/regions";

export default async function JockeyProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const jockey = getJockey(slug);
  if (!jockey) notFound();

  const { t } = await getLocaleContext();
  const banner = localizeImage(jockeyImage(jockey.region), t);
  const portrait = jockeyPortrait(jockey);
  const peers = jockeysByRegion(jockey.region)
    .filter((j) => j.slug !== jockey.slug)
    .slice(0, 4);

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={`${regionLabel(jockey.region)} · #${jockey.rank}`}
        title={jockey.name}
        subtitle={jockey.excerpt}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/jockeys"
            className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-ink hover:border-turf/40"
          >
            ← {t("jockeys.back")}
          </Link>
          <Link
            href={`/jockeys?region=${jockey.region}`}
            className="rounded-full bg-turf-mid px-4 py-2 text-sm font-medium text-white hover:bg-turf-mid"
          >
            {t("jockeys.titleRegion", { region: regionLabel(jockey.region) })}
          </Link>
          <Link
            href={`/races?region=${jockey.region}`}
            className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-ink hover:border-turf/40"
          >
            {t("region.viewCards", { region: regionLabel(jockey.region) })}
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <article>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: t("jockeys.wins"), value: String(jockey.wins) },
                { label: t("jockeys.mounts"), value: String(jockey.mounts) },
                { label: t("jockeys.winRate"), value: jockey.winRate },
                { label: t("jockeys.rank"), value: `#${jockey.rank}` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-line bg-panel p-4">
                  <p className="text-xs uppercase tracking-wide text-ink-muted">{stat.label}</p>
                  <p className="mt-2 font-display text-3xl text-turf">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4 text-[17px] leading-8 text-ink">
              {jockey.body.map((para) => (
                <p key={para.slice(0, 32)}>{para}</p>
              ))}
            </div>
          </article>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-line bg-panel">
              <RacePhoto
                image={portrait}
                alt={jockey.name}
                className="aspect-square sm:aspect-[4/5]"
                sizes="420px"
              />
              <div className="space-y-3 p-5 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {t("jockeys.nationality")}
                  </p>
                  <p className="font-medium text-ink">{jockey.nationality}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">{t("jockeys.base")}</p>
                  <p className="font-medium text-ink">{jockey.base}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {t("jockeys.style")}
                  </p>
                  <p className="font-medium text-ink">{jockey.style}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {t("jockeys.signature")}
                  </p>
                  <p className="font-medium text-ink">{jockey.signature}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-panel p-5">
              <h3 className="font-display text-xl text-turf">
                {t("jockeys.moreInRegion", { region: regionLabel(jockey.region) })}
              </h3>
              <ul className="mt-4 space-y-3">
                {peers.map((peer) => (
                  <li key={peer.slug}>
                    <Link
                      href={`/jockeys/${peer.slug}`}
                      className="flex items-center justify-between gap-3 text-sm hover:text-turf"
                    >
                      <span className="flex items-center gap-2">
                        <RacePhoto
                          image={jockeyPortrait(peer)}
                          alt={peer.name}
                          className="h-8 w-8 shrink-0 rounded-full ring-1 ring-line"
                          sizes="32px"
                        />
                        <span>
                          #{peer.rank} {peer.name}
                        </span>
                      </span>
                      <span className="text-ink-muted">{peer.winRate}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
