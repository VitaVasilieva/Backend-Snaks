import express from "express";
import {
  getAllOrder,
  getUserOrder,
  updateOrderStatus,
  deleteOrder,
} from "../controllers/orderController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getUserOrder);
router.get("/admin", getAllOrder);
router.patch("/:id/paid", updateOrderStatus);
router.delete("/admin/:id", deleteOrder);
export default router;
