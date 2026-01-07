import Product from "../models/productModel.js";
import cloudinary from "../config/cloudinary.js";
import Cart from "../models/Cart.js";

export const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, variants } = req.body;

    const parsedVariants =
      typeof variants === "string" ? JSON.parse(variants) : variants;

    const imageUrl =
      req.file?.path ||
      req.file?.location ||
      req.file?.url ||
      req.file?.secure_url ||
      "";
    // Створюємо товар у MongoDB
    const product = await Product.create({
      name,
      description,
      price,
      image: imageUrl,
      category,
      variants: parsedVariants,
    });

    res.status(201).json(product);
  } catch (err) {
    console.error("Помилка при створенні товару:", err);
    res
      .status(500)
      .json({ message: "Помилка створення товару", error: err.message });
  }
};

// Отримати всі товари
export const getProducts = async (req, res) => {
  try {
    const { category, search, weight, minPrice, maxPrice } = req.query;
    const filter = {};

    if (category && category !== "Всі") {
      filter.category = category;
    }

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    if (weight) {
      filter["variants.weight"] = weight;
    }

    if (minPrice || maxPrice) {
      filter.variants = { $elemMatch: {} };
      if (minPrice)
        filter.variants.$elemMatch.price = {
          ...filter.variants.$elemMatch.price,
          $gte: Number(minPrice),
        };
      if (maxPrice)
        filter.variants.$elemMatch.price = {
          ...filter.variants.$elemMatch.price,
          $lte: Number(maxPrice),
        };
    }

    const products = await Product.find(filter);

    res.status(200).json(products);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Не вдалося отримати товари", error: err.message });
  }
};

export const getProductsById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Товар не знайдено" });
    res.json(product);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Помилка отримання товару", error: err.message });
  }
};

// Видалити товар
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Товар не знайдено" });
    await Cart.updateMany(
      {},
      { $pull: { products: { productId: req.params.id } } }
    );
    res.status(200).json({ message: "Товар видалено" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Не вдалося видалити товар", error: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!product) return res.status(404).json({ message: "Товар не знайдено" });
    res.status(200).json(product);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Не вдалося оновити товар", error: err.message });
  }
};

export const checkAdmin = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Неавторизовано", isAdmin: false });
  }
  res.json({
    message: "Авторизація підтверждена",
    isAdmin: req.user.role === "admin",
    user: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role,
    },
  });
};
