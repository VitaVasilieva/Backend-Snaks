import express from "express";
import {
  createProduct,
  getProducts,
  getProductsById,
  deleteProduct,
  updateProduct,
  checkAdmin,
} from "../controllers/productController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import parser from "../middleware/multer.js";
// import basicAuthMiddleware from "../middleware/basicAuthMiddleware.js";
import combinedAuthMiddleware from "../middleware/combinedAuthMiddleware.js";

const router = express.Router();
router.get("/", getProducts);
router.get("/:id", getProductsById);
router.post(
  "/",
  combinedAuthMiddleware,
  adminMiddleware,
  parser.single("image"),
  createProduct
);
router.delete("/:id", combinedAuthMiddleware, adminMiddleware, deleteProduct);
router.put("/:id", combinedAuthMiddleware, adminMiddleware, updateProduct);

export default router;
