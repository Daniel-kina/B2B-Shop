import { Router } from "express";
import {
  showProducts,
  showProductDetails,
} from "../controllers/product.controller.js";
import { optionalAuthenticate } from "../middleware/optionalAuthenticate.js";

const productRouter = Router();
productRouter.get("/", optionalAuthenticate, showProducts);
productRouter.get("/:id", optionalAuthenticate, showProductDetails);

export default productRouter;
