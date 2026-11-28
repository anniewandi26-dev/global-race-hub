import Link from "next/link";
import { RacePhoto } from "@/components/race-photo";
import { registerUser } from "@/lib/actions/auth";
import { getLocaleContext } from "@/i18n/get-locale";
import { REGION_IMAGES } from "@/lib/racing-images";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const { t } = await getLocaleContext();
  const errorMessage =
    params.error === "exists"
      ? t("register.errorExists")
      : params.error === "invalid"
        ? t("register.errorInvalid")
        : null;

  return (
    <div className="mx-auto grid min-h-[78vh] max-w-5xl items-stretch md:my-10 md:mx-4 md:grid-cols-2 md:overflow-hidden md:rounded-3xl md:border md:border-line lg:mx-auto">
      <RacePhoto
        image={REGION_IMAGES.france}
        priority
        className="min-h-[240px] md:min-h-full"
        sizes="50vw"
      />
      <div className="flex flex-col justify-center bg-panel px-6 py-12 sm:px-10">
        <p className="text-xs uppercase tracking-[0.25em] text-gold">{t("register.join")}</p>
        <h1 className="mt-2 font-display text-4xl text-turf">{t("register.title")}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t("register.subtitle")}</p>
        {errorMessage && (
          <p className="mt-4 rounded-lg bg-silk/10 px-3 py-2 text-sm text-silk">{errorMessage}</p>
        )}
        <form action={registerUser} className="mt-8 space-y-4">
          <label className="block text-sm">
            <span className="text-ink-muted">{t("register.name")}</span>
            <input
              name="name"
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 outline-none focus:border-turf"
            />
          </label>
          <label className="block text-sm">
            <span className="text-ink-muted">{t("login.email")}</span>
            <input
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 outline-none focus:border-turf"
            />
          </label>
          <label className="block text-sm">
            <span className="text-ink-muted">{t("login.password")}</span>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 outline-none focus:border-turf"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-turf-mid py-3 text-sm font-semibold text-white hover:bg-turf-mid"
          >
            {t("register.submit")}
          </button>
        </form>
        <p className="mt-6 text-sm text-ink-muted">
          {t("register.hasAccount")}{" "}
          <Link href="/login" className="font-medium text-silk hover:underline">
            {t("login.title")}
          </Link>
        </p>
      </div>
    </div>
  );
}
