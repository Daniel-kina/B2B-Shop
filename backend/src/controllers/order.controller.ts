import type { Request, Response } from "express";
import { getOrders } from "../services/order.service.js";

function showOrders(req: Request, res: Response) {
  const { page, limit } = req.query;
  const userId = req.auth?.user.id;
  const companyId = req.auth?.user.companyId;

  if (!userId || !companyId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const orders = getOrders(Number(page), Number(limit), userId, companyId);

  res.json(orders);
}

function showOrderDetails(req: Request, res: Response) {
  const { id } = req.params;

  if (typeof id !== "string" || id.trim() === "") {
    return res.status(400).json({ error: "Invalid order ID" });
  }

  // Placeholder for actual order retrieval logic
  res.json({ orderId: id, message: "Order details would be here." });
}

function createOrder(req: Request, res: Response) {
  // Placeholder for actual order creation logic
  res.status(201).json({ message: "Order created successfully." });
}

function updateOrder(req: Request, res: Response) {
  const { id } = req.params;

  if (typeof id !== "string" || id.trim() === "") {
    return res.status(400).json({ error: "Invalid order ID" });
  }

  // Placeholder for actual order update logic
  res.json({ orderId: id, message: "Order updated successfully." });
}

function deleteOrder(req: Request, res: Response) {
  const { id } = req.params;

  if (typeof id !== "string" || id.trim() === "") {
    return res.status(400).json({ error: "Invalid order ID" });
  }

  // Placeholder for actual order deletion logic
  res.json({ orderId: id, message: "Order deleted successfully." });
}

function deleteItemInOrder(req: Request, res: Response) {
  const { orderId, itemId } = req.params;

  if (typeof orderId !== "string" || orderId.trim() === "") {
    return res.status(400).json({ error: "Invalid order ID" });
  }

  if (typeof itemId !== "string" || itemId.trim() === "") {
    return res.status(400).json({ error: "Invalid item ID" });
  }

  // Placeholder for actual item deletion logic
  res.json({
    orderId,
    itemId,
    message: "Item deleted from order successfully.",
  });
}

export {
  showOrders,
  showOrderDetails,
  createOrder,
  updateOrder,
  deleteOrder,
  deleteItemInOrder,
};
