export function formatOdds(odds: number) {
  return odds.toFixed(2);
}

export function formatPT(amount: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export { formatMoney, formatMoneyLocal } from "@/lib/currency";

export function formatRaceTime(date: Date | string | null | undefined) {
  if (!date) return "TBA";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(d);
}

export function statusLabel(status: string) {
  switch (status) {
    case "NS":
      return "Not started";
    case "live":
      return "Live";
    case "result_pending":
      return "Result pending";
    case "FT":
      return "Final";
    default:
      return status;
  }
}
