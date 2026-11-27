import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { RacePhoto } from "@/components/race-photo";
import { getLocaleContext } from "@/i18n/get-locale";
import { HERO_IMAGE } from "@/lib/racing-images";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string; next?: string }>;
}) {
  const params = await searchParams;
  const { t } = await getLocaleContext();

  return (
    <div className="mx-auto grid min-h-[78vh] max-w-5xl items-stretch gap-0 overflow-hidden rounded-none px-0 py-0 md:grid-cols-2 md:rounded-3xl md:border md:border-line md:my-10 md:mx-4 lg:mx-auto">
      <RacePhoto image={HERO_IMAGE} priority className="min-h-[240px] md:min-h-full" sizes="50vw" />
      <div className="flex flex-col justify-center bg-white px-6 py-12 sm:px-10">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">{t("login.welcome")}</p>
        <h1 className="mt-2 font-display text-4xl text-turf">{t("login.title")}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t("login.demo")}</p>
        {params.registered && (
          <p className="mt-4 rounded-lg bg-turf/10 px-3 py-2 text-sm text-turf">
            {t("login.created")}
          </p>
        )}
        <div className="mt-8">
          <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-canvas" />}>
            <LoginForm
              labels={{
                email: t("login.email"),
                password: t("login.password"),
                submit: t("login.submit"),
                signing: t("login.signing"),
                invalid: t("login.invalid"),
              }}
            />
          </Suspense>
        </div>
        <p className="mt-6 text-sm text-ink-muted">
          {t("login.new")}{" "}
          <Link href="/register" className="font-medium text-silk hover:underline">
            {t("login.create")}
          </Link>
        </p>
      </div>
    </div>
  );
}
