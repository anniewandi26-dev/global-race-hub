# POSTTIME

Global horse racing news and **virtual** betting for USA, Dubai, France, Singapore, and Macau.

**Real cards. Virtual stakes.** No real-money wagering.

## Quick start

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo login: `demo@posttime.race` / `posttime123`

## Live sync

- Without `SPORTSTATS_API_KEY`: seed cards for real venues + Macau adapter, odds drift every ~3 minutes on sync.
- With `SPORTSTATS_API_KEY`: pulls upcoming races for USA / Dubai / France / Singapore from SportStatsAPI; Macau still uses the dedicated adapter.
- Cron: `GET /api/cron?secret=YOUR_CRON_SECRET` every 3 minutes (see `vercel.json`).

## Stack

Next.js 15 · Prisma (SQLite) · NextAuth · Tailwind CSS 4
