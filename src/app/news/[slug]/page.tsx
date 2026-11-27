import Link from "next/link";
import { notFound } from "next/navigation";
import { RacePhoto } from "@/components/race-photo";
import { imageForNews } from "@/lib/racing-images";
import { regionLabel } from "@/lib/regions";
import { prisma } from "@/lib/prisma";

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await prisma.newsArticle.findUnique({ where: { slug } });
  if (!article) notFound();

  const image = imageForNews(article.region, article.coverHint);

  return (
    <article>
      <div className="relative isolate min-h-[46vh] overflow-hidden bg-turf-deep text-canvas">
        <RacePhoto image={image} priority className="absolute inset-0" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-turf-deep via-turf-deep/55 to-turf-deep/25" />
        <div className="relative mx-auto flex min-h-[46vh] max-w-3xl flex-col justify-end px-4 pb-10 pt-24 sm:px-6">
          <Link href="/news" className="text-sm text-gold-light hover:underline">
            ← All news
          </Link>
          <p className="mt-6 text-xs uppercase tracking-[0.25em] text-gold-light">
            {regionLabel(article.region)}
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{article.title}</h1>
          <p className="mt-4 text-sm text-canvas/75">
            {new Date(article.publishedAt).toLocaleString("en-GB", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <p className="text-lg text-ink-muted">{article.excerpt}</p>
        <div className="mt-8 space-y-4 text-[17px] leading-8 text-ink">
          {article.body.split("\n\n").map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
