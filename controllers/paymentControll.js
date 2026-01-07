import axios from "axios";
import Cart from "../models/Cart.js";

export const createPayment = async (req, res) => {
  try {
    const userId = req.user._id;
    const cart = await Cart.findOne({ userId }).populate("products.productId");
    if (!cart || cart.products.length === 0) {
      return res.status(400).json({ message: "Кошик порожній" });
    }
    const basketOrder = cart.products.map((item) => {
      const price = item.variant?.price ?? item.productId.price;
      const sum = price * 100;
      return {
        name:
          item.productId.name +
          (item.variant?.weight ? `(${item.variant.weight})` : ""),
        qty: item.quantity,
        sum,
        total: sum * item.quantity,
        unit: "шт.",
        code: item.productId._id.toString(),
        discounts: [{ type: null, mode: null, value: null }],
      };
    });

    const totalAmount = basketOrder.reduce((acc, i) => acc + i.total, 0);

    const payload = {
      amount: totalAmount,
      ccy: 980,
      merchantPaymInfo: {
        reference: Date.now().toString(),
        destination: "Оплата замовлення",
        comment: "Оплата товарів",
      },
      redirectUrl: "http://localhost:5173/products",
      webHookUrl: "http://localhost:5173/products",
      validity: 3600,
    };

    const response = await axios.post(
      "https://api.monobank.ua/api/merchant/invoice/create",
      payload,
      {
        headers: {
          "X-Token": process.env.MONOBANK_TOKEN,
          "Content-Type": "application/json",
        },
      }
    );
    res.json({
      success: true,
      pageUrl: response.data.pageUrl,
      invoiceId: response.data.invoiceId,
      qrId: response.data.qrId,
    });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({
      success: false,
      message: "Помилка при створенні платежу",
      err: err.response?.data || err.message,
    });
  }
};
