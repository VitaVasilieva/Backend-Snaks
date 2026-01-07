import express from "express";
import {
  register,
  login,
  getMe,
  logout,
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { body } from "express-validator";
import validateRequest from "../middleware/validateRequest.js";

import { checkAdmin } from "../controllers/productController.js";
import combinedAuthMiddleware from "../middleware/combinedAuthMiddleware.js";

const router = express.Router();

router.post(
  "/register",
  [
    ///для перевірки додаткової///
    body("email").isEmail().withMessage("Не вірний формат email"),
    body("pass")
      .isLength({ min: 6 })
      .withMessage("Пароль повинен містити не менше 6 символів"),
  ],
  validateRequest,
  register
);
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Не вірний формат email"),
    body("pass")
      .isLength({ min: 6 })
      .withMessage("Пароль повинен містити не менше 6 символів"),
  ],
  validateRequest,
  login
);
router.get("/me", authMiddleware, getMe);
router.post("/logout", logout);

router.get("/check", combinedAuthMiddleware, checkAdmin);

router.get("/login", (req, res) => {
  res.send("Login router works");
});
router.get("/register", (req, res) => {
  res.send("Register router works");
});

export default router;
