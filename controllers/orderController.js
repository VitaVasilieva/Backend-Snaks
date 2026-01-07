import Order from "../models/orderModel.js";

//Отримання всі замовлення для адміна

export const getAllOrder = async (req, res) => {
  try {
    const order = await Order.find().sort({ createdAt: -1 });
    res.status(200).json(order);
  } catch (err) {
    console.log("Помилка отримання замовлення");
    res.status(500).json("Помилка сервера");
  }
};

export const getUserOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const order = await Order.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json(order);
  } catch (err) {
    console.log("Помилка отримання замовлення користувача");
    res.status(500).json("Помилка сервера");
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paid } = req.body;
    const order = await Order.findByIdAndUpdate(id, { paid }, { new: true });

    if (!order) {
      return res.status(404).json("Замовлення не знайдено");
    }
    res.status(200).json(order);
  } catch (err) {
    console.log("Помилка оновлення статусу");
    res.status(500).json("Помилка сервера");
  }
};

export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByIdAndDelete(id);
    res.json("Замовлення видалено");
  } catch (err) {
    console.log("Помилка видалення");
    res.status(500).json("Помилка видалення");
  }
};
