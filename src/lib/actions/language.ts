"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  LANG_COOKIE,
  LANG_MANUAL_COOKIE,
  isLocale,
  type Locale,
} from "@/i18n/config";

/** Kept for server forms; UI switcher uses /api/language + hard reload. */
export async function setLanguage(locale: string, manual = true) {
  if (!isLocale(locale)) return { error: "Unsupported language." };

  const jar = await cookies();
  jar.set(LANG_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  jar.set(LANG_MANUAL_COOKIE, manual ? "1" : "0", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  revalidatePath("/", "layout");
  return { ok: true as const, locale: locale as Locale };
}

export async function resetLanguageToIp() {
  const jar = await cookies();
  jar.set(LANG_MANUAL_COOKIE, "0", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
  return { ok: true as const };
}
