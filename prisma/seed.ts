import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { NEWS_SEED } from "../src/lib/news-seed";
import { syncRacingData } from "../src/lib/racing/sync";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("posttime123", 10);
  await prisma.user.upsert({
    where: { email: "demo@posttime.race" },
    create: {
      email: "demo@posttime.race",
      name: "Demo Player",
      passwordHash,
      balance: 10000,
    },
    update: {
      passwordHash,
      balance: 10000,
    },
  });

  for (const article of NEWS_SEED) {
    await prisma.newsArticle.upsert({
      where: { slug: article.slug },
      create: article,
      update: {
        title: article.title,
        excerpt: article.excerpt,
        body: article.body,
        region: article.region,
        coverHint: article.coverHint,
        publishedAt: article.publishedAt,
      },
    });
  }

  const result = await syncRacingData();
  console.log("Seeded demo user demo@posttime.race / posttime123");
  console.log("Synced racing:", result);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
