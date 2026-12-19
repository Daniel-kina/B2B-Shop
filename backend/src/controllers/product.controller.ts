import type { Request, Response } from "express";
import { getProducts, getProductById } from "../services/product.service.js";
import { productPaginationSchema } from "../validators/product.schemas.js";

async function showProducts(req: Request, res: Response) {
  const parsedQuery = productPaginationSchema.safeParse(req.query);
  if (!parsedQuery.success) {
    return res.status(400).json({ error: "Invalid pagination parameters" });
  }

  try {
    const companyId = req.auth?.user.companyId;
    const products = await getProducts(
      parsedQuery.data.page,
      parsedQuery.data.limit,
      companyId
    );

    return res.json({ products });
  } catch (error) {
    console.error("Error retrieving products:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

async function showProductDetails(req: Request, res: Response) {
  const { id } = req.params;

  if (typeof id !== "string" || id.trim() === "") {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  try {
    const companyId = req.auth?.user.companyId;
    const product = await getProductById(id, companyId);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    return res.json({ product });
  } catch (error) {
    console.error("Error retrieving product:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export { showProducts, showProductDetails };
