import { prisma } from "./lib/prisma.js";

async function main(): Promise<void> {
  const companyCount = await prisma.company.count();
  console.info(`Database connection successful. Companies: ${companyCount}`);
}

try {
  await main();
} catch (error) {
  console.error("Database check failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
