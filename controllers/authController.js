import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
// реєстрація
export const register = async (req, res) => {
  try {
    const { email, pass, role } = req.body;

    if (!passwordRegex.test(pass)) {
      return res.status(400).json({
        message: "Пароль повинен містити великі, малі літери та цифри (мін. 8)",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email вже використовується" });

    const hashedPassword = await bcrypt.hash(pass, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
      role: role || "user",
    });

    const { password, ...userData } = user._doc;
    res.status(201).json(userData);
  } catch (err) {
    res.status(500).json({ message: "Зареєструватися не вдалося" });
  }
};

// логін
export const login = async (req, res) => {
  try {
    const { email, pass } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "Користувача не знайдено" });

    const isValid = await bcrypt.compare(pass, user.password);
    if (!isValid)
      return res.status(401).json({ message: "Невірний email або пароль" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // httpOnly cookies//
    res.cookie("token", token, {
      httpOnly: true,
      secure: false, //true якщо https
      sameSite: "lax", //дозволяє переходити між різними локал хост
      maxAge: 7 * 24 * 60 * 60 * 1000, //7 днів
    });
    res.status(200).json({
      message: "Успішний вхід",
      role: user.role,
    });

    // res.status(200).json({
    //   token,
    //   id: user._id,
    //   email: user.email,
    //   role: user.role,
    // });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Залогінитись не вдалося", error: err.message });
  }
};
export const getMe = async (req, res) => {
  try {
    const user = req.user; // user вже є у authMiddleware
    res.status(200).json({
      id: user._id,
      email: user.email,
      role: user.role,
      cart: user.cart,
    });
  } catch (err) {
    res.status(500).json({ message: "Не вдалося отримати профіль" });
  }
};
//логаут очищення кукіс/
export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: false, //true якщо https
      sameSite: "lax",
    });
    res.status(200).json({ message: "Вихід успішний" });
  } catch (err) {
    res.status(500).json({ message: "Не вдалося вийти з профіля" });
  }
};
