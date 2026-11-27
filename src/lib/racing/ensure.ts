import { prisma } from "@/lib/prisma";
import { syncRacingData } from "@/lib/racing/sync";

/** Don't block page renders on refresh — odds drift can wait. */
const STALE_MS = 30 * 60 * 1000;
const STATUS_CACHE_MS = 15_000;

let syncInFlight: Promise<unknown> | null = null;
let statusCache: { raceCount: number; lastSync: Date | null; at: number } | null = null;

function kickBackgroundSync() {
  if (syncInFlight) return;
  syncInFlight = syncRacingData()
    .catch(async (error) => {
      const message = error instanceof Error ? error.message : "sync failed";
      try {
        await prisma.syncState.upsert({
          where: { id: "global" },
          create: {
            id: "global",
            lastError: message,
            lastSync: new Date(),
            source: "error",
          },
          update: { lastError: message },
        });
      } catch {
        // ignore secondary failures
      }
    })
    .finally(() => {
      syncInFlight = null;
      statusCache = null;
    });
}

export async function ensureRacingData() {
  const now = Date.now();
  if (statusCache && now - statusCache.at < STATUS_CACHE_MS) {
    if (statusCache.raceCount === 0) {
      // fall through to full path
    } else {
      const stale =
        !statusCache.lastSync || now - statusCache.lastSync.getTime() > STALE_MS;
      if (stale) kickBackgroundSync();
      return;
    }
  }

  const [state, raceCount] = await Promise.all([
    prisma.syncState.findUnique({ where: { id: "global" } }),
    prisma.race.count(),
  ]);

  statusCache = {
    raceCount,
    lastSync: state?.lastSync ?? null,
    at: now,
  };

  const stale =
    !state?.lastSync ||
    Date.now() - new Date(state.lastSync).getTime() > STALE_MS;

  // Empty DB: must wait so pages have something to show.
  if (raceCount === 0) {
    try {
      await syncRacingData();
      statusCache = null;
    } catch (error) {
      const message = error instanceof Error ? error.message : "sync failed";
      await prisma.syncState.upsert({
        where: { id: "global" },
        create: {
          id: "global",
          lastError: message,
          lastSync: new Date(),
          source: "error",
        },
        update: { lastError: message },
      });
      throw error;
    }
    return;
  }

  if (stale) {
    kickBackgroundSync();
  }
}
