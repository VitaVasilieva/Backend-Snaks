import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { createPayment } from "../controllers/paymentControll.js";

const router = express.Router();

router.post("/pay", authMiddleware, createPayment);

export default router;
