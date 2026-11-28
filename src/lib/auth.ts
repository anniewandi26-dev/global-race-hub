import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import type { CurrencyCode } from "@/lib/currency";
import { isCurrencyCode } from "@/lib/currency";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  // Required in production — set NEXTAUTH_SECRET in the host env (never commit it).
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
        });
        if (!user) return null;
        const ok = await compare(credentials.password, user.passwordHash);
        if (!ok) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name ?? user.email.split("@")[0],
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        const dbUser = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { balance: true, name: true, email: true, currency: true },
        });
        if (dbUser) {
          session.user.balance = dbUser.balance;
          session.user.name = dbUser.name ?? dbUser.email.split("@")[0];
          session.user.email = dbUser.email;
          session.user.currency = (
            isCurrencyCode(dbUser.currency) ? dbUser.currency : "USD"
          ) as CurrencyCode;
        }
      }
      return session;
    },
  },
};
