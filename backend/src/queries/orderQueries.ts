import { prisma } from "../../lib/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";

type OrderDatabase = typeof prisma | Prisma.TransactionClient;

function currentOrderInclude(companyId: string) {
  const now = new Date();
  return {
    items: {
      include: {
        product: {
          include: {
            customerPrices: {
              where: {
                companyId,
                validFrom: { lte: now },
                OR: [{ validUntil: null }, { validUntil: { gte: now } }],
              },
              select: { unitPrice: true },
            },
          },
        },
      },
    },
  } satisfies Prisma.OrderInclude;
}

export type CurrentOrder = Prisma.OrderGetPayload<{
  include: ReturnType<typeof currentOrderInclude>;
}>;

function withOrderTransaction<T>(
  callback: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return prisma.$transaction(callback);
}

/*
  
*/

async function findCurrentOrder(
  userId: string,
  companyId: string,
  db: OrderDatabase = prisma
): Promise<CurrentOrder | null> {
  return db.order.findFirst({
    where: {
      createdById: userId,
      companyId,
      status: "DRAFT",
    },
    include: currentOrderInclude(companyId),
  });
}

async function findActiveProductWithCustomerPrice(
  productId: string,
  companyId: string,
  db: OrderDatabase = prisma
) {
  const now = new Date();
  return db.product.findFirst({
    where: {
      id: productId,
      isActive: true,
    },
    include: {
      customerPrices: {
        where: {
          companyId,
          validFrom: { lte: now },
          OR: [{ validUntil: null }, { validUntil: { gte: now } }],
        },
        select: { unitPrice: true },
      },
    },
  });
}

async function findCartItem(
  orderId: string,
  productId: string,
  db: OrderDatabase = prisma
) {
  return db.orderItem.findFirst({
    where: { orderId, productId },
  });
}

async function createDraftOrder(
  userId: string,
  companyId: string,
  db: OrderDatabase
) {
  return db.order.create({
    data: {
      companyId,
      createdById: userId,
      status: "DRAFT",
    },
  });
}

async function createOrderItem(
  orderId: string,
  productId: string,
  sku: string,
  quantity: number,
  unitPrice: Prisma.Decimal,
  db: OrderDatabase
) {
  return db.orderItem.create({
    data: { orderId, productId, sku, quantity, unitPrice },
  });
}

async function updateOrderItem(
  itemId: string,
  quantity: number,
  unitPrice: Prisma.Decimal,
  db: OrderDatabase
) {
  return db.orderItem.update({
    where: { id: itemId },
    data: { quantity, unitPrice },
  });
}

async function deleteOrderItem(itemId: string, db: OrderDatabase) {
  return db.orderItem.delete({ where: { id: itemId } });
}

async function updateOrderTotal(
  orderId: string,
  totalAmount: Prisma.Decimal,
  db: OrderDatabase
) {
  return db.order.update({
    where: { id: orderId },
    data: { totalAmount },
  });
}

async function findAllOrders(
  page: number,
  limit: number,
  userId: string,
  companyId: string
) {
  return prisma.order.findMany({
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { createdAt: "desc" },
    where: { createdById: userId, companyId },
  });
}

async function findOrderById(orderId: string) {
  return prisma.order.findFirst({ where: { id: orderId } });
}

async function createOrder(orderData: Prisma.OrderCreateInput) {
  return prisma.order.create({ data: orderData });
}

export {
  createDraftOrder,
  createOrder,
  createOrderItem,
  currentOrderInclude,
  deleteOrderItem,
  findActiveProductWithCustomerPrice,
  findAllOrders,
  findCartItem,
  findCurrentOrder,
  findOrderById,
  updateOrderItem,
  updateOrderTotal,
  withOrderTransaction,
};
