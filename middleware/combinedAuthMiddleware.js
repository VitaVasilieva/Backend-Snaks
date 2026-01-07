// import jwt from "jsonwebtoken";
// import bcrypt from "bcrypt";
// import User from "../models/userModel.js";

// const combinedAuthMiddleware = async (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader) {
//     return res.status(401).json({ message: "Необхідний токен авторизації" });
//   }

//   // --- JWT Bearer Token ---
//   if (authHeader.startsWith("Bearer ")) {
//     try {
//       const token = authHeader.split(" ")[1];
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       const user = await User.findById(decoded.id).select("-password");
//       if (!user)
//         return res.status(404).json({ message: "Користувача не знайдено" });

//       req.user = user;
//       return next();
//     } catch (err) {
//       return res.status(401).json({ message: "Недійсний токен" });
//     }
//   }

//   // --- Basic Auth ---
//   if (authHeader.startsWith("Basic ")) {
//     try {
//       const base64Credentials = authHeader.split(" ")[1];
//       const credentials = Buffer.from(base64Credentials, "base64").toString(
//         "utf-8"
//       );
//       const [email, password] = credentials.split(":");

//       const user = await User.findOne({ email });
//       if (!user)
//         return res.status(401).json({ message: "Користувача не знайдено" });

//       const isValid = await bcrypt.compare(password, user.password);
//       if (!isValid) return res.status(401).json({ message: "Невірний пароль" });

//       req.user = user;
//       return next();
//     } catch (err) {
//       return res
//         .status(500)
//         .json({ message: "Помилка авторизації", error: err.message });
//     }
//   }

//   return res.status(401).json({ message: "Необхідний токен авторизації" });
// };
// export default combinedAuthMiddleware;

import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const combinedAuthMiddleware = async (req, res, next) => {
  try {
    //Беремо токен з кукіс
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: "Токен не знайдено" });
    }

    //Перевіряємо токен
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //Знаходимо користувача
    const user = await User.findById(decoded.id).select("-password");
    if (!user)
      return res.status(404).json({ message: "Користувача не знайдено" });

    //Зберігаємо користувача в запит
    req.user = user;
    next();
  } catch (err) {
    console.log("Помилка токена");
    res.status(403).json({ message: "Недійсний токен або не має доступу" });
  }
};
export default combinedAuthMiddleware;
