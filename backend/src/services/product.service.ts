import { findAllProducts, findProductById } from "../queries/productQueries.js";

function getProducts(page: number, limit: number, companyId: string = "0") {
  return findAllProducts(page, limit, companyId);
}

function getProductById(productId: string, companyId: string = "0") {
  return findProductById(productId, companyId);
}

export { getProducts, getProductById };
