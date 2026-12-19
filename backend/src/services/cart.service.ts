import { Prisma } from "../../generated/prisma/client.js";
import {
  createDraftOrder,
  createOrderItem,
  currentOrderInclude,
  deleteOrderItem,
  findActiveProductWithCustomerPrice,
  findCartItem,
  findCurrentOrder,
  updateOrderItem,
  updateOrderTotal,
  withOrderTransaction,
  type CurrentOrder,
} from "../queries/orderQueries.js";

const MAX_ORDER_ITEM_QUANTITY = 2_147_483_647;

type Cart = Omit<CurrentOrder, "items" | "totalAmount"> & {
  items: Array<{
    id: string;
    productId: string;
    sku: string;
    quantity: number;
    unitPrice: Prisma.Decimal;
    lineTotal: Prisma.Decimal;
    product: Omit<CurrentOrder["items"][number]["product"], "customerPrices">;
  }>;
  totalAmount: Prisma.Decimal;
};

function toCart(order: CurrentOrder): Cart {
  let totalAmount = new Prisma.Decimal(0);
  const items = order.items.map((item) => {
    const { customerPrices, ...product } = item.product;
    const unitPrice = customerPrices[0]?.unitPrice ?? product.basePrice;
    const lineTotal = unitPrice.mul(item.quantity);
    totalAmount = totalAmount.plus(lineTotal);

    return {
      id: item.id,
      productId: item.productId,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice,
      lineTotal,
      product,
    };
  });

  const { items: _orderItems, totalAmount: _storedTotal, ...orderData } = order;
  return { ...orderData, items, totalAmount };
}

async function getCart(
  userId: string,
  companyId: string
): Promise<Cart | null> {
  const order = await findCurrentOrder(userId, companyId);
  return order ? toCart(order) : null;
}

async function addCartItem(
  userId: string,
  companyId: string,
  productId: string,
  quantity: number
): Promise<
  | { kind: "not_found" }
  | { kind: "quantity_limit" }
  | { kind: "success"; created: boolean; cart: Cart }
> {
  return withOrderTransaction(async (tx) => {
    const product = await findActiveProductWithCustomerPrice(
      productId,
      companyId,
      tx
    );
    if (!product) {
      return { kind: "not_found" };
    }

    const unitPrice = product.customerPrices[0]?.unitPrice ?? product.basePrice;
    const existingOrder = await findCurrentOrder(userId, companyId, tx);
    const currentItem = existingOrder
      ? await findCartItem(existingOrder.id, productId, tx)
      : null;
    const newQuantity = (currentItem?.quantity ?? 0) + quantity;

    if (newQuantity > MAX_ORDER_ITEM_QUANTITY) {
      return { kind: "quantity_limit" };
    }

    const orderId =
      existingOrder?.id ?? (await createDraftOrder(userId, companyId, tx)).id;

    if (currentItem) {
      await updateOrderItem(currentItem.id, newQuantity, unitPrice, tx);
    } else {
      await createOrderItem(
        orderId,
        product.id,
        product.sku,
        quantity,
        unitPrice,
        tx
      );
    }

    const updatedOrder = await tx.order.findUnique({
      where: { id: orderId },
      include: currentOrderInclude(companyId),
    });
    if (!updatedOrder) {
      throw new Error("Cart order disappeared during item update");
    }

    const cart = toCart(updatedOrder);
    await updateOrderTotal(orderId, cart.totalAmount, tx);

    return {
      kind: "success",
      created: !currentItem,
      cart: { ...cart, totalAmount: cart.totalAmount },
    };
  });
}

async function setCartItemQuantity(
  userId: string,
  companyId: string,
  productId: string,
  quantity: number
): Promise<{ kind: "not_found" } | { kind: "success"; cart: Cart }> {
  return withOrderTransaction(async (tx) => {
    const order = await findCurrentOrder(userId, companyId, tx);
    if (!order) {
      return { kind: "not_found" };
    }

    const item = await findCartItem(order.id, productId, tx);
    if (!item) {
      return { kind: "not_found" };
    }

    if (quantity === 0) {
      await deleteOrderItem(item.id, tx);
    } else {
      const product = await findActiveProductWithCustomerPrice(
        productId,
        companyId,
        tx
      );
      if (!product) {
        return { kind: "not_found" };
      }

      const unitPrice =
        product.customerPrices[0]?.unitPrice ?? product.basePrice;
      await updateOrderItem(item.id, quantity, unitPrice, tx);
    }

    const updatedOrder = await tx.order.findUnique({
      where: { id: order.id },
      include: currentOrderInclude(companyId),
    });
    if (!updatedOrder) {
      throw new Error("Cart order disappeared during quantity update");
    }

    const cart = toCart(updatedOrder);
    await updateOrderTotal(order.id, cart.totalAmount, tx);
    return { kind: "success", cart };
  });
}

async function removeCartItem(
  userId: string,
  companyId: string,
  productId: string
): Promise<Cart | null> {
  return withOrderTransaction(async (tx) => {
    const order = await findCurrentOrder(userId, companyId, tx);
    if (!order) {
      return null;
    }

    const item = await findCartItem(order.id, productId, tx);
    if (!item) {
      return null;
    }

    await deleteOrderItem(item.id, tx);
    const updatedOrder = await tx.order.findUnique({
      where: { id: order.id },
      include: currentOrderInclude(companyId),
    });
    if (!updatedOrder) {
      throw new Error("Cart order disappeared during item removal");
    }

    const cart = toCart(updatedOrder);
    await updateOrderTotal(order.id, cart.totalAmount, tx);
    return cart;
  });
}

export { addCartItem, getCart, removeCartItem, setCartItemQuantity };
