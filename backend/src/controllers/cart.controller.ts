import type { Request, Response } from "express";
import {
  addCartItem,
  getCart,
  removeCartItem,
  setCartItemQuantity,
} from "../services/cart.service.js";
import {
  addCartItemSchema,
  deleteCartItemParamsSchema,
  updateCartItemBodySchema,
  updateCartItemParamsSchema,
} from "../validators/cart.schemas.js";

function getIdentity(req: Request, res: Response) {
  const user = req.auth?.user;
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return null;
  }
  return { userId: user.id, companyId: user.companyId };
}

async function showCart(req: Request, res: Response) {
  const identity = getIdentity(req, res);
  if (!identity) return;

  try {
    return res.status(200).json({
      cart: await getCart(identity.userId, identity.companyId),
    });
  } catch (error) {
    console.error("Error retrieving cart:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

async function addItem(req: Request, res: Response) {
  const identity = getIdentity(req, res);
  if (!identity) return;

  const parsed = addCartItemSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid cart item data" });
  }

  try {
    const result = await addCartItem(
      identity.userId,
      identity.companyId,
      parsed.data.productId,
      parsed.data.quantity
    );

    if (result.kind === "not_found") {
      return res.status(404).json({ error: "Product not found" });
    }
    if (result.kind === "quantity_limit") {
      return res
        .status(400)
        .json({ error: "Cart item quantity exceeds limit" });
    }

    return res.status(result.created ? 201 : 200).json({ cart: result.cart });
  } catch (error) {
    console.error("Error adding cart item:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

async function updateItem(req: Request, res: Response) {
  const identity = getIdentity(req, res);
  if (!identity) return;

  const parsedParams = updateCartItemParamsSchema.safeParse(req.params);
  const parsedBody = updateCartItemBodySchema.safeParse(req.body);
  if (!parsedParams.success || !parsedBody.success) {
    return res.status(400).json({ error: "Invalid cart item data" });
  }

  try {
    const result = await setCartItemQuantity(
      identity.userId,
      identity.companyId,
      parsedParams.data.productId,
      parsedBody.data.quantity
    );
    if (result.kind === "not_found") {
      return res.status(404).json({ error: "Product or cart item not found" });
    }

    return res.status(200).json({ cart: result.cart });
  } catch (error) {
    console.error("Error updating cart item:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

async function deleteItem(req: Request, res: Response) {
  const identity = getIdentity(req, res);
  if (!identity) return;

  const parsedParams = deleteCartItemParamsSchema.safeParse(req.params);
  if (!parsedParams.success) {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  try {
    const cart = await removeCartItem(
      identity.userId,
      identity.companyId,
      parsedParams.data.productId
    );
    if (!cart) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    return res.status(200).json({ cart });
  } catch (error) {
    console.error("Error deleting cart item:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export { addItem, deleteItem, showCart, updateItem };
