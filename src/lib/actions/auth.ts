"use server";

import { hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export async function registerUser(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .toLowerCase()
    .trim();
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || password.length < 6) {
    redirect("/register?error=invalid");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect("/register?error=exists");
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: name || email.split("@")[0],
      passwordHash: await hash(password, 10),
      // Welcome bonus: free 100 U betting credit on register
      balance: 100,
    },
  });

  await prisma.walletLedger.create({
    data: {
      userId: user.id,
      kind: "BONUS",
      amount: 100,
      balanceAfter: 100,
      note: "register_welcome_100",
    },
  });

  redirect("/login?registered=1");
}
