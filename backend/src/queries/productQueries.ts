import { prisma } from "../../lib/prisma.js";

async function findAllProducts(page: number, limit: number) {
  return prisma.product.findMany({
    where: { isActive: true },
    skip: (page - 1) * limit,
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
  });
}

async function findProductById(productId: string) {
  return prisma.product.findFirst({
    where: {
      id: productId,
      isActive: true,
    },
  });
}

async function findCustomerPrices(companyId: string, productIds: string[]) {
  if (productIds.length === 0) {
    return [];
  }

  const now = new Date();
  return prisma.customerPrice.findMany({
    where: {
      companyId,
      productId: { in: productIds },
      validFrom: { lte: now },
      OR: [{ validUntil: null }, { validUntil: { gte: now } }],
    },
    select: {
      productId: true,
      unitPrice: true,
    },
  });
}

export { findAllProducts, findCustomerPrices, findProductById };
