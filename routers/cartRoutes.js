import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  addToCart,
  removeFromCart,
  getCart,
  updateQuantity,
} from "../controllers/cartController.js";
import Cart from "../models/Cart.js";

const router = express.Router();

router.post("/add", authMiddleware, addToCart);
router.delete("/remove", authMiddleware, removeFromCart);
router.get("/", authMiddleware, getCart);
router.patch("/:productId", authMiddleware, updateQuantity);

// GET /api/cart/:userId — отримати кошик користувача
router.get("/cart/:userId", async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.params.userId }).populate(
      "products.productId"
    );
    if (!cart) return res.json({ products: [] });
    res.json(cart);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Помилка при отриманні кошика" });
  }
});
export default router;
