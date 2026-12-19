import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import stdRouter from "./routes/stdRouter.js";
import authRouter from "./routes/auth.routes.js";
import productRouter from "./routes/product.routes.js";
import cartRouter from "./routes/cart.routes.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use("/api/cart", cartRouter);
app.use("/", stdRouter);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
