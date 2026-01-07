// import User from "../models/userModel.js";
// import bcrypt from "bcrypt";

// const basicAuthMiddleware = async (req, res, next) => {
//   const authHeader = req.headers.authorization;

//   if (!authHeader?.startsWith("Basic ")) {
//     return res.status(401).json({ message: "Необхідний Basic Auth" });
//   }

//   // Декодуємо Base64 -> username:password
//   const base64Credentials = authHeader.split(" ")[1];
//   const credentials = Buffer.from(base64Credentials, "base64").toString(
//     "utf-8"
//   );
//   const [email, password] = credentials.split(":");

//   try {
//     const user = await User.findOne({ email });
//     if (!user)
//       return res.status(401).json({ message: "Користувача не знайдено" });

//     const isValid = await bcrypt.compare(password, user.password);
//     if (!isValid) return res.status(401).json({ message: "Невірний пароль" });

//     req.user = user; // додаємо користувача для подальшого використання
//     next();
//   } catch (err) {
//     res
//       .status(500)
//       .json({ message: "Помилка авторизації", error: err.message });
//   }
// };

// export default basicAuthMiddleware;
