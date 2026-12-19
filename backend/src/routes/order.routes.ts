import { Router } from "express";

const orderRouter = Router();

orderRouter.get("/", (req, res) => {
  res.json("Order route");
});

export default orderRouter;
