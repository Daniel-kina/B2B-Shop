import {
  findAllProducts,
  findCustomerPrices,
  findProductById,
} from "../queries/productQueries.js";

async function getProducts(page: number, limit: number, companyId?: string) {
  const products = await findAllProducts(page, limit);
  const customerPrices =
    companyId && products.length > 0
      ? await findCustomerPrices(
          companyId,
          products.map((product) => product.id)
        )
      : [];
  const pricesByProductId = new Map(
    customerPrices.map((customerPrice) => [
      customerPrice.productId,
      customerPrice.unitPrice,
    ])
  );

  return products.map((product) => ({
    ...product,
    price: pricesByProductId.get(product.id) ?? product.basePrice,
  }));
}

async function getProductById(productId: string, companyId?: string) {
  const product = await findProductById(productId);
  if (!product) {
    return null;
  }

  const customerPrices = companyId
    ? await findCustomerPrices(companyId, [product.id])
    : [];

  return {
    ...product,
    price: customerPrices[0]?.unitPrice ?? product.basePrice,
  };
}

export { getProducts, getProductById };
