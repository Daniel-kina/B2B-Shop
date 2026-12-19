import { findAllOrders, findOrderById } from "../queries/orderQueries.js";

async function getOrders(
  page: number,
  limit: number,
  userId: string,
  companyId: string
) {
  return findAllOrders(page, limit, userId, companyId);
}

async function getOrderById(orderId: string) {
  return findOrderById(orderId);
}

function createOrder(orderData: OrderInput) {
  // Placeholder for actual order creation logic
  return { message: "Order created successfully." };
}

function addItemToOrder(orderId: string, itemData: ItemInput) {
  if (typeof orderId !== "string" || orderId.trim() === "") {
    throw new Error("Invalid order ID");
  }

  // Placeholder for actual item addition logic
  return { orderId, message: "Item added to order successfully." };
}

export { getOrders, getOrderById, createOrder, addItemToOrder };
