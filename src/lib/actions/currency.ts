"use server";

import { cookies } from "next/headers";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import {
  CURRENCY_COOKIE,
  CURRENCY_MANUAL_COOKIE,
  isCurrencyCode,
  type CurrencyCode,
} from "@/lib/currency";
import { prisma } from "@/lib/prisma";

export async function setCurrency(currency: string) {
  if (!isCurrencyCode(currency)) {
    return { error: "Unsupported currency." };
  }

  const jar = await cookies();
  jar.set(CURRENCY_COOKIE, currency, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  jar.set(CURRENCY_MANUAL_COOKIE, "1", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { currency },
    });
  }

  revalidatePath("/", "layout");
  return { ok: true as const, currency: currency as CurrencyCode };
}

export async function getPreferredCurrency(): Promise<CurrencyCode> {
  // Cookie first — avoids a DB round-trip on every page that only needs display currency.
  const jar = await cookies();
  const cookie = jar.get(CURRENCY_COOKIE)?.value;
  if (cookie && isCurrencyCode(cookie)) return cookie;

  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { currency: true },
    });
    if (user && isCurrencyCode(user.currency)) return user.currency;
  }

  return "USD";
}
