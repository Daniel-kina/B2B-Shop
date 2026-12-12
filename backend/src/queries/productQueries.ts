import { prisma } from "../../lib/prisma.js";

async function findAllProducts(
  page: number,
  limit: number,
  companyId: string = "0"
) {
  return prisma.product.findMany({
    skip: (page - 1) * limit,
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      customerPrices: {
        where: {
          companyId: companyId,
        },
      },
    },
  });
}

async function findProductById(productId: string, companyId: string = "0") {
  return prisma.product.findUnique({
    where: { id: productId },
    include: {
      customerPrices: {
        where: {
          companyId: companyId,
        },
      },
    },
  });
}

export { findAllProducts, findProductById };
