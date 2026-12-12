import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcrypt";
import { OrderStatus, UserRole } from "../generated/prisma/enums.js";
import type { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

const demoPassword = process.env.SEED_PASSWORD ?? "DemoPass123!";
const resetConfirmation = "ALLOW_DATABASE_RESET";
const seededOrderId = "seed-order-acme-pending";

function assertNotProduction(): void {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seed and reset scripts are disabled in production.");
  }
}

async function seedData(
  tx: Prisma.TransactionClient,
  passwordHash: string
): Promise<void> {
  await tx.company.upsert({
    where: { id: "seed-company-acme" },
    update: { name: "Acme Industrial Supply", approvalLimit: "2000.00" },
    create: {
      id: "seed-company-acme",
      name: "Acme Industrial Supply",
      approvalLimit: "2000.00",
    },
  });
  await tx.company.upsert({
    where: { id: "seed-company-northwind" },
    update: { name: "Northwind Manufacturing", approvalLimit: "5000.00" },
    create: {
      id: "seed-company-northwind",
      name: "Northwind Manufacturing",
      approvalLimit: "5000.00",
    },
  });

  const users = [
    {
      id: "seed-user-acme-admin",
      email: "admin@acme.test",
      name: "Alex Admin",
      role: UserRole.COMPANY_ADMIN,
      companyId: "seed-company-acme",
    },
    {
      id: "seed-user-acme-buyer",
      email: "buyer@acme.test",
      name: "Bailey Buyer",
      role: UserRole.BUYER,
      companyId: "seed-company-acme",
    },
    {
      id: "seed-user-acme-approver",
      email: "approver@acme.test",
      name: "Avery Approver",
      role: UserRole.APPROVER,
      companyId: "seed-company-acme",
    },
    {
      id: "seed-user-northwind-admin",
      email: "admin@northwind.test",
      name: "Noah Northwind",
      role: UserRole.COMPANY_ADMIN,
      companyId: "seed-company-northwind",
    },
  ];

  for (const user of users) {
    await tx.user.upsert({
      where: { id: user.id },
      update: {
        email: user.email,
        name: user.name,
        passwordHash,
        role: user.role,
        companyId: user.companyId,
      },
      create: {
        ...user,
        passwordHash,
      },
    });
  }

  const products = [
    {
      id: "seed-product-aluminium-profile",
      sku: "ALU-4040",
      name: "Aluminium profile 40 x 40 mm",
      description: "Anodized modular aluminium profile.",
      stockQuantity: 120,
      basePrice: "24.50",
    },
    {
      id: "seed-product-hex-bolt",
      sku: "BOLT-M8-30",
      name: "Hex bolt M8 x 30 mm",
      description: "Zinc-plated steel hex bolt.",
      stockQuantity: 500,
      basePrice: "0.12",
    },
    {
      id: "seed-product-assembly-gloves",
      sku: "GLOVE-ASSEMBLY-L",
      name: "Assembly gloves, size L",
      description: "Reusable protective assembly gloves.",
      stockQuantity: 80,
      basePrice: "4.90",
    },
  ];

  for (const product of products) {
    await tx.product.upsert({
      where: { id: product.id },
      update: {
        sku: product.sku,
        name: product.name,
        description: product.description,
        stockQuantity: product.stockQuantity,
        basePrice: product.basePrice,
      },
      create: product,
    });
  }

  const prices = [
    {
      companyId: "seed-company-acme",
      productId: "seed-product-aluminium-profile",
      unitPrice: "22.00",
      discountPercent: "10.00",
    },
    {
      companyId: "seed-company-acme",
      productId: "seed-product-hex-bolt",
      unitPrice: "0.10",
      discountPercent: null,
    },
    {
      companyId: "seed-company-northwind",
      productId: "seed-product-aluminium-profile",
      unitPrice: "23.00",
      discountPercent: "6.12",
    },
  ];

  for (const price of prices) {
    await tx.customerPrice.upsert({
      where: {
        companyId_productId: {
          companyId: price.companyId,
          productId: price.productId,
        },
      },
      update: {
        unitPrice: price.unitPrice,
        discountPercent: price.discountPercent,
        validUntil: null,
      },
      create: price,
    });
  }

  await tx.order.deleteMany({ where: { id: seededOrderId } });
  await tx.order.create({
    data: {
      id: seededOrderId,
      companyId: "seed-company-acme",
      createdById: "seed-user-acme-buyer",
      status: OrderStatus.PENDING_APPROVAL,
      totalAmount: "45.00",
      items: {
        create: [
          {
            productId: "seed-product-aluminium-profile",
            sku: "ALU-4040",
            quantity: 2,
            unitPrice: "22.00",
          },
          {
            productId: "seed-product-hex-bolt",
            sku: "BOLT-M8-30",
            quantity: 10,
            unitPrice: "0.10",
          },
        ],
      },
    },
  });
}

export async function seedDatabase(): Promise<void> {
  assertNotProduction();
  const passwordHash = await bcrypt.hash(demoPassword, 10);
  await prisma.$transaction((tx) => seedData(tx, passwordHash));
}

export async function resetDatabase(): Promise<void> {
  assertNotProduction();
  if (process.env[resetConfirmation] !== "true") {
    throw new Error(
      `Set ${resetConfirmation}=true to confirm deleting all application data.`
    );
  }

  const passwordHash = await bcrypt.hash(demoPassword, 10);
  await prisma.$transaction(async (tx) => {
    await tx.session.deleteMany();
    await tx.orderItem.deleteMany();
    await tx.order.deleteMany();
    await tx.customerPrice.deleteMany();
    await tx.product.deleteMany();
    await tx.user.deleteMany();
    await tx.company.deleteMany();
    await seedData(tx, passwordHash);
  });
}

async function main(): Promise<void> {
  if (process.argv.includes("--reset")) {
    await resetDatabase();
    console.info("Database data reset and demo data seeded.");
  } else {
    await seedDatabase();
    console.info("Demo data seeded.");
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main()
    .catch((error: unknown) => {
      console.error("Database seed operation failed:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
