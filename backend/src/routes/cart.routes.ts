import { Router } from "express";
import {
  addItem,
  deleteItem,
  showCart,
  updateItem,
} from "../controllers/cart.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const cartRouter = Router();

cartRouter.use(authenticate);
cartRouter.get("/", showCart);
cartRouter.post("/items", addItem);
cartRouter.patch("/items/:productId", updateItem);
cartRouter.delete("/items/:productId", deleteItem);

export default cartRouter;
