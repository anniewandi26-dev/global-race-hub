import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const result = await prisma.user.updateMany({ data: { balance: 0 } });
const users = await prisma.user.findMany({
  select: { email: true, balance: true },
});
console.log("cleared", result.count);
console.log(users);
await prisma.$disconnect();
