import Cart from "../models/Cart.js";
import Product from "../models/productModel.js";

// ➕ Додати до кошика
export const addToCart = async (req, res) => {
  const { productId, variantId, quantity } = req.body;
  const userId = req.user._id;

  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Товар не знайдено" });

    const variant = product.variants.find(
      (v) => v._id.toString() === variantId
    );

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        products: [
          {
            productId,
            variant: variant
              ? {
                  _id: variant._id,
                  weight: variant.weight,
                  price: variant.price,
                }
              : null,
            quantity: quantity || 1,
          },
        ],
      });
    } else {
      // Шукаємо такий самий товар і варіант
      const existing = cart.products.find(
        (p) =>
          p.productId.toString() === productId &&
          p.variant?._id === (variant?._id?.toString() || null)
      );

      if (existing) {
        existing.quantity += quantity || 1;
      } else {
        cart.products.push({
          productId,
          variant: variant
            ? {
                _id: variant._id,
                weight: variant.weight,
                price: variant.price,
              }
            : null,
          quantity: quantity || 1,
        });
      }
    }

    await cart.save();
    const populated = await cart.populate("products.productId");
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Помилка при додаванні товару в кошик" });
  }
};

// 🗑 Видалити товар із кошика
export const removeFromCart = async (req, res) => {
  const userId = req.user._id;
  const { productId, variantId } = req.body;

  try {
    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ message: "Кошик не знайдено" });

    cart.products = cart.products.filter(
      (p) =>
        !(
          p.productId.toString() === productId &&
          (p.variant?._id || null) === (variantId || null)
        )
    );

    await cart.save();
    const populated = await cart.populate("products.productId");
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Помилка при видаленні товару" });
  }
};

// 🔄 Оновити кількість
export const updateQuantity = async (req, res) => {
  const userId = req.user._id;
  const { productId } = req.params;
  const { variantId, quantity } = req.body;

  try {
    const cart = await Cart.findOne({ userId });
    if (!cart) return res.status(404).json({ message: "Кошик не знайдено" });

    const item = cart.products.find(
      (p) =>
        p.productId.toString() === productId &&
        (p.variant?._id || null) === (variantId || null)
    );

    if (!item) return res.status(404).json({ message: "Товар не знайдено" });

    item.quantity = Math.max(1, quantity);
    await cart.save();

    const populated = await cart.populate("products.productId");
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Помилка при оновленні кількості" });
  }
};

// 📦 Отримати кошик користувача
// export const getCart = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const cart = await Cart.findOne({ userId }).populate("products.productId");

//     res.json(cart || { userId, products: [] });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Помилка при завантаженні кошика" });
//   }
// };
export const getCart = async (req, res) => {
  const userId = req.user._id;

  try {
    let cart = await Cart.findOne({ userId }).populate("products.productId");
    if (!cart) return res.status(404).json({ message: "Кошик не знайдено" });

    // Видаляємо товари, яких уже немає у Product
    cart.products = cart.products.filter((p) => p.productId !== null);

    await cart.save();
    res.json(cart);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Помилка отримання кошика" });
  }
};
