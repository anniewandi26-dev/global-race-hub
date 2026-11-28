import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/race-photo";
import { PersonAvatar } from "@/components/person-avatar";
import { getLocaleContext } from "@/i18n/get-locale";
import {
  getTrainer,
  trainerImage,
  trainerInitials,
  trainersByRegion,
} from "@/lib/trainers";
import { localizeImage } from "@/lib/racing-images";
import { regionLabel } from "@/lib/regions";

export default async function TrainerProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trainer = getTrainer(slug);
  if (!trainer) notFound();

  const { t } = await getLocaleContext();
  const banner = localizeImage(trainerImage(trainer.region), t);
  const peers = trainersByRegion(trainer.region)
    .filter((x) => x.slug !== trainer.slug)
    .slice(0, 4);

  return (
    <div>
      <PageBanner
        image={banner}
        eyebrow={`${regionLabel(trainer.region)} · #${trainer.rank}`}
        title={trainer.name}
        subtitle={trainer.excerpt}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/trainers"
            className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-ink hover:border-turf/40"
          >
            ← {t("trainers.back")}
          </Link>
          <Link
            href={`/trainers?region=${trainer.region}`}
            className="rounded-full bg-turf-mid px-4 py-2 text-sm font-medium text-white hover:bg-turf-mid"
          >
            {t("trainers.titleRegion", { region: regionLabel(trainer.region) })}
          </Link>
          <Link
            href={`/races?region=${trainer.region}`}
            className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-ink hover:border-turf/40"
          >
            {t("region.viewCards", { region: regionLabel(trainer.region) })}
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <article>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: t("trainers.wins"), value: String(trainer.wins) },
                { label: t("trainers.runners"), value: String(trainer.runners) },
                { label: t("trainers.winRate"), value: trainer.winRate },
                { label: t("trainers.rank"), value: `#${trainer.rank}` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-line bg-panel p-4">
                  <p className="text-xs uppercase tracking-wide text-ink-muted">{stat.label}</p>
                  <p className="mt-2 font-display text-3xl text-turf">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4 text-[17px] leading-8 text-ink">
              {trainer.body.map((para) => (
                <p key={para.slice(0, 32)}>{para}</p>
              ))}
            </div>
          </article>

          <aside className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-line bg-panel">
              <div className="flex aspect-square items-center justify-center bg-canvas sm:aspect-[4/5]">
                <PersonAvatar
                  name={trainer.name}
                  initials={trainerInitials(trainer.name)}
                  photo={trainer.photo}
                  className="h-40 w-40 text-4xl sm:h-48 sm:w-48"
                  sizes="192px"
                />
              </div>
              <div className="space-y-3 p-5 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {t("trainers.nationality")}
                  </p>
                  <p className="font-medium text-ink">{trainer.nationality}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {t("trainers.base")}
                  </p>
                  <p className="font-medium text-ink">{trainer.base}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {t("trainers.style")}
                  </p>
                  <p className="font-medium text-ink">{trainer.style}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {t("trainers.signature")}
                  </p>
                  <p className="font-medium text-ink">{trainer.signature}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-panel p-5">
              <h3 className="font-display text-xl text-turf">
                {t("trainers.moreInRegion", { region: regionLabel(trainer.region) })}
              </h3>
              <ul className="mt-4 space-y-3">
                {peers.map((peer) => (
                  <li key={peer.slug}>
                    <Link
                      href={`/trainers/${peer.slug}`}
                      className="flex items-center justify-between gap-3 text-sm hover:text-turf"
                    >
                      <span className="flex items-center gap-2">
                        <PersonAvatar
                          name={peer.name}
                          initials={trainerInitials(peer.name)}
                          photo={peer.photo}
                          className="h-8 w-8 text-[10px]"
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
