import { NextResponse, type NextRequest } from "next/server";
import {
  LANG_COOKIE,
  LANG_MANUAL_COOKIE,
  isLocale,
  type Locale,
} from "@/i18n/config";
import { CURRENCY_COOKIE, CURRENCY_MANUAL_COOKIE } from "@/lib/currency";

const YEAR = 60 * 60 * 24 * 365;
const COUNTRY_COOKIE = "posttime_country";

function isHttps(req: NextRequest) {
  return (
    req.nextUrl.protocol === "https:" ||
    req.headers.get("x-forwarded-proto") === "https"
  );
}

function applyCookie(
  res: NextResponse,
  req: NextRequest,
  name: string,
  value: string,
  maxAge = YEAR,
) {
  res.cookies.set(name, value, {
    path: "/",
    maxAge,
    sameSite: "lax",
    secure: isHttps(req),
  });
}

function clearCookie(res: NextResponse, req: NextRequest, name: string) {
  res.cookies.set(name, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
    secure: isHttps(req),
  });
}

/** POST { locale: "zh-CN" } or { auto: true } — reliable cookie switch for tunnels/localhost. */
export async function POST(req: NextRequest) {
  let body: { locale?: string; auto?: boolean } = {};
  try {
    body = (await req.json()) as { locale?: string; auto?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.auto) {
    const res = NextResponse.json({ ok: true, auto: true });
    // Leave auto mode and wipe stale locale/country/currency so middleware re-reads IP.
    applyCookie(res, req, LANG_MANUAL_COOKIE, "0");
    clearCookie(res, req, LANG_COOKIE);
    clearCookie(res, req, COUNTRY_COOKIE);
    applyCookie(res, req, CURRENCY_MANUAL_COOKIE, "0");
    clearCookie(res, req, CURRENCY_COOKIE);
    return res;
  }

  const locale = body.locale;
  if (!locale || !isLocale(locale)) {
    return NextResponse.json({ error: "Unsupported language" }, { status: 400 });
  }

  const res = NextResponse.json({ ok: true, locale: locale as Locale });
  applyCookie(res, req, LANG_COOKIE, locale as Locale);
  applyCookie(res, req, LANG_MANUAL_COOKIE, "1");
  return res;
}
