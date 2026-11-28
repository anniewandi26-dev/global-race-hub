import Link from "next/link";
import { PageBanner, RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import { preferHomeRegion } from "@/lib/geo-preferences";
import { NEWS_SEED } from "@/lib/news-seed";
import { HERO_IMAGE, imageForNews, imageForRegion, localizeImage } from "@/lib/racing-images";
import { regionLabel } from "@/lib/regions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function ensureNews() {
  const count = await prisma.newsArticle.count();
  if (count > 0) return;
  for (const article of NEWS_SEED) {
    await prisma.newsArticle.upsert({
      where: { slug: article.slug },
      create: article,
      update: {},
    });
  }
}

export default async function NewsPage() {
  await ensureNews();
  const { t, homeRegion } = await getLocaleContext();
  const raw = await prisma.newsArticle.findMany({
    orderBy: { publishedAt: "desc" },
  });
  const articles = preferHomeRegion(raw, homeRegion);
  const hero = localizeImage(homeRegion ? imageForRegion(homeRegion) : HERO_IMAGE, t);

  return (
    <div>
      <PageBanner
        image={hero}
        eyebrow={t("news.eyebrow")}
        title={t("news.title")}
        subtitle={t("news.subtitle")}
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          {articles.map((article) => {
            const image = localizeImage(imageForNews(article.region, article.coverHint), t);
            return (
              <Link
                key={article.id}
                href={`/news/${article.slug}`}
                className="overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-turf/30 hover:shadow-lg hover:shadow-turf/5"
              >
                <RacePhoto image={image} alt={image.alt} className="aspect-[16/9]" sizes="520px" />
                <div className="p-6">
                  <p className="text-xs uppercase tracking-wide text-ink-muted">
                    {regionLabel(article.region)} ·{" "}
                    {new Date(article.publishedAt).toLocaleDateString()}
                  </p>
                  <h2 className="mt-3 font-display text-2xl leading-snug text-ink">
                    {article.title}
                  </h2>
                  <p className="mt-3 text-sm text-ink-muted">{article.excerpt}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
