"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

type Labels = {
  email: string;
  password: string;
  submit: string;
  signing: string;
  invalid: string;
};

export function LoginForm({ labels }: { labels: Labels }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: String(form.get("email")),
      password: String(form.get("password")),
      redirect: false,
    });
    setPending(false);
    if (res?.error) {
      setError(labels.invalid);
      return;
    }
    const next = searchParams.get("next");
    const safeNext =
      next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
    router.push(safeNext);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line bg-white p-6">
      <label className="block text-sm">
        <span className="text-ink-muted">{labels.email}</span>
        <input
          name="email"
          type="email"
          required
          defaultValue="demo@posttime.race"
          className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 outline-none focus:border-turf"
        />
      </label>
      <label className="block text-sm">
        <span className="text-ink-muted">{labels.password}</span>
        <input
          name="password"
          type="password"
          required
          defaultValue="posttime123"
          className="mt-1 w-full rounded-lg border border-line bg-canvas px-3 py-2.5 outline-none focus:border-turf"
        />
      </label>
      {error && <p className="text-sm text-silk">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-turf py-3 text-sm font-semibold text-white hover:bg-turf-mid disabled:opacity-60"
      >
        {pending ? labels.signing : labels.submit}
      </button>
    </form>
  );
}
