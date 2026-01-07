import express from "express";
import {
  createPay,
  callbackPay,
  sendTelegramMessage,
} from "../controllers/liqPayController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create", authMiddleware, createPay);
router.post("/callback", callbackPay);

export default router;
