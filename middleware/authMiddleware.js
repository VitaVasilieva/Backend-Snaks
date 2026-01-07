import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const authMiddleware = async (req, res, next) => {
  // const authHeader = req.headers.authorization;
  // if (!authHeader?.startsWith("Bearer ")) {
  //   return res.status(401).json({ message: "Необхідний токен авторизації" });
  // }

  // const token = authHeader.split(" ")[1];

  try {
    //token беремо із cookies//
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: "Необхідна авторизація" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Користувача не знайдено" });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: "Недійсний токен", error: err.message });
  }
};

export default authMiddleware;
