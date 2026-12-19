import { z } from "zod";

const productIdParamsSchema = z.object({
  productId: z.string().trim().min(1),
});

export const addCartItemSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(2_147_483_647),
});

export const updateCartItemParamsSchema = productIdParamsSchema;

export const updateCartItemBodySchema = z.object({
  quantity: z.number().int().min(0).max(2_147_483_647),
});

export const deleteCartItemParamsSchema = productIdParamsSchema;
