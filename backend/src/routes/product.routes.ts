import { Router } from "express";
import {
  showProducts,
  showProductDetails,
} from "../controllers/product.controller.js";
import { optionalAuthenticate } from "../middleware/optionalAuthenticate.js";

const productRouter = Router();
productRouter.get("/products", optionalAuthenticate, showProducts);
productRouter.get("/products/:id", optionalAuthenticate, showProductDetails);

export default productRouter;
