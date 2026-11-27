import "next-auth";
import type { CurrencyCode } from "@/lib/currency";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      balance?: number;
      currency?: CurrencyCode;
    };
  }
}
