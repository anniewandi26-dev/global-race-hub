import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const result = await prisma.user.updateMany({ data: { balance: 0 } });
console.log("zeroed", result.count);
await prisma.$disconnect();
