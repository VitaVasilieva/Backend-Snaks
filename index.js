import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import "./config/db.js";
import cookieParser from "cookie-parser";

import authRoutes from "./routers/authRoutes.js";
import productRoutes from "./routers/productRoutes.js";
import cartRoutes from "./routers/cartRoutes.js";
import paymentRoures from "./routers/paymentRoures.js";

import novaPoshtaRoutes from "./routers/novaPoshtaRoutes.js";
import liqPayRoutes from "./routers/liqPayRouters.js";

import orderRoutes from "./routers/orderRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);

app.use("/api/np", novaPoshtaRoutes);
app.use("/api/liqPay", liqPayRoutes);

app.use("/api", paymentRoures);

app.use("/api/orders", orderRoutes);
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
