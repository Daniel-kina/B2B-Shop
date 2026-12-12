import type { Request, Response } from "express";
import { getProducts, getProductById } from "../services/product.service.js";

function showProducts(req: Request, res: Response) {
  const { page, Limit } = req.body;
  const companyId = req.auth?.user?.companyId;

  const products = getProducts(page, Limit, companyId);

  if (!products) {
    return res.status(404).json({ error: "No products found" });
  }
  res.json({ products });
}

function showProductDetails(req: Request, res: Response) {
  const { id } = req.params;
  const companyId = req.auth?.user?.companyId;

  if (typeof id !== "string" || id.trim() === "") {
    return res.status(400).json({ error: "Invalid product ID" });
  }

  const product = getProductById(id, companyId);

  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json({ product });
}

export { showProducts, showProductDetails };
