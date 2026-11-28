"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { SupportChatButton } from "@/components/support-chat";
import { walletWithdraw } from "@/lib/actions/wallet";
import { type CurrencyCode } from "@/lib/currency";

type Mode = "deposit" | "withdraw";
type Labels = Record<string, string>;

const DEPOSIT_ADDRESSES = [
  {
    id: "trc20",
    network: "TRC20",
    address: "TM55T9UDyVjURnEwvzhY66g7inH9LjZm1s",
  },
  {
    id: "eth",
    network: "ETH",
    address: "0x12f9a562E19Ceb91EDD95cc511BCA333E8a1D32A",
  },
] as const;
const PRESETS_U = [50, 100, 200, 500, 1000, 2000];

export function WalletCashier({
  balanceUsd,
  currency: _currency,
  labels,
}: {
  balanceUsd: number;
  currency: CurrencyCode;
  labels: Labels;
}) {
  void _currency;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>("deposit");
  const [amountU, setAmountU] = useState("100");
  const [walletAddr, setWalletAddr] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [liveBalance, setLiveBalance] = useState(balanceUsd);

  const supportLabels = {
    button: labels["support.button"],
    title: labels["support.title"],
    placeholder: labels["support.placeholder"],
    send: labels["support.send"],
    close: labels["support.close"],
    online: labels["support.online"],
    greeting: labels["support.greeting"],
    depositHint: labels["support.depositHint"],
    reply: labels["support.reply"],
  };

  useEffect(() => {
    setLiveBalance(balanceUsd);
  }, [balanceUsd]);

  const amount = useMemo(() => {
    const n = Number(amountU);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.round(n * 100) / 100;
  }, [amountU]);

  function submit() {
    setMessage(null);
    setError(null);
    if (amount < 10) {
      setError(labels["account.minAmount"]?.replace("{amount}", "10 U") ?? "Min 10 U");
      return;
    }
    if (mode === "withdraw" && walletAddr.trim().length < 8) {
      setError(labels["account.walletAddress"] ?? "Enter USDT address");
      return;
    }

    startTransition(async () => {
      setBusy(true);
      setMessage(labels["account.processing"]);
      try {
        if (mode === "deposit") {
          // Demo: deposit always fails — user must contact support.
          await new Promise((r) => setTimeout(r, 600));
          setBusy(false);
          setMessage(null);
          setError(labels["account.depositContactSupport"]);
          return;
        }

        const res = await walletWithdraw(amount);
        if (!res.ok) {
          setError(
            res.error === "insufficient"
              ? labels["account.withdrawFail"]
              : String(res.error),
          );
          setMessage(null);
          return;
        }
        setLiveBalance(res.balance);
        setMessage(`${labels["account.withdrawOk"]} −${res.taken} U`);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error");
        setMessage(null);
      } finally {
        setBusy(false);
      }
    });
  }

  async function copyAddress(id: string, address: string) {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedId(id);
      setMessage(labels["account.cryptoCopied"]);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setError(labels["account.cryptoAddress"]);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-panel px-4 py-4">
        <p className="text-[11px] uppercase tracking-wide text-ink-muted">
          {labels["account.balance"]}
        </p>
        <p className="mt-1 font-display text-3xl text-turf">
          {liveBalance.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          <span className="text-lg text-ink-muted">U</span>
        </p>
        <p className="mt-1 text-xs text-ink-muted">{labels["account.uOnly"]}</p>
      </div>

      <div className="flex rounded-full border border-line bg-panel p-1">
        {(["deposit", "withdraw"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setMessage(null);
              setError(null);
            }}
            className={clsx(
              "flex-1 rounded-full px-3 py-2.5 text-sm font-semibold transition",
              mode === m ? "bg-turf-mid text-white" : "text-ink-muted hover:text-ink",
            )}
          >
            {m === "deposit" ? labels["account.deposit"] : labels["account.withdraw"]}
          </button>
        ))}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          {labels["account.amount"]} (U)
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS_U.map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => {
                setAmountU(String(u));
                setError(null);
              }}
              className={clsx(
                "rounded-full border px-3 py-1.5 text-xs font-semibold tabular-nums",
                Number(amountU) === u
                  ? "border-turf bg-turf/5 text-turf"
                  : "border-line bg-panel text-ink",
              )}
            >
              {u} U
            </button>
          ))}
        </div>
        <input
          type="number"
          min={0}
          step="1"
          value={amountU}
          onChange={(e) => setAmountU(e.target.value)}
          className="mt-3 w-full rounded-xl border border-line bg-panel px-4 py-3 text-lg font-semibold tabular-nums text-ink outline-none focus:border-turf"
        />
      </div>

      {mode === "deposit" ? (
        <div className="space-y-3 rounded-2xl border border-line bg-panel p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {labels["account.cryptoAddress"]} · USDT (U)
          </p>
          {DEPOSIT_ADDRESSES.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <p className="text-[11px] font-semibold tracking-wide text-turf">
                {item.network}
              </p>
              <div className="flex items-stretch gap-2">
                <code className="min-w-0 flex-1 break-all rounded-xl border border-line bg-canvas px-3 py-3 text-xs text-ink">
                  {item.address}
                </code>
                <button
                  type="button"
                  onClick={() => void copyAddress(item.id, item.address)}
                  className="shrink-0 rounded-xl bg-turf-mid px-3 text-xs font-semibold text-white"
                >
                  {copiedId === item.id
                    ? labels["account.cryptoCopied"]
                    : labels["account.copy"]}
                </button>
              </div>
            </div>
          ))}
          <p className="text-xs text-ink-muted">{labels["account.cryptoSend"]}</p>
        </div>
      ) : (
        <label className="block rounded-2xl border border-line bg-panel p-4 text-xs text-ink-muted">
          {labels["account.walletAddress"]} · USDT (U)
          <input
            value={walletAddr}
            onChange={(e) => setWalletAddr(e.target.value)}
            placeholder="T…"
            className="mt-2 w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none focus:border-turf"
          />
        </label>
      )}

      {error ? (
        <div className="space-y-2 rounded-xl border border-silk/30 bg-silk/10 px-3 py-3">
          <p className="text-sm font-medium text-silk">{error}</p>
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="w-full rounded-full bg-turf-mid px-4 py-2.5 text-sm font-semibold text-white hover:bg-turf-mid"
          >
            {labels["support.button"]}
          </button>
        </div>
      ) : null}
      {message ? (
        <p className="rounded-xl border border-turf/30 bg-turf/10 px-3 py-2 text-sm font-medium text-turf">
          {message}
        </p>
      ) : null}

      <button
        type="button"
        disabled={pending || busy}
        onClick={submit}
        className="w-full rounded-full bg-turf-mid px-4 py-3.5 text-sm font-semibold text-white hover:bg-turf-mid disabled:opacity-60"
      >
        {busy || pending
          ? labels["account.processing"]
          : `${mode === "deposit" ? labels["account.deposit"] : labels["account.withdraw"]} ${amount || 0} U`}
      </button>

      <SupportChatButton
        variant="fab"
        open={chatOpen}
        onOpenChange={setChatOpen}
        labels={supportLabels}
      />
    </div>
  );
}
