import crypto from "crypto";
import Cart from "../models/Cart.js";
import Product from "../models/productModel.js";
import { getNextOrderNumber } from "./counterController.js";
import dotenv from "dotenv";
import axios from "axios";
import Order from "../models/orderModel.js";
dotenv.config();

const LIQPAY_PUBLIC = process.env.LIQPAY_PUBLIC;
const LIQPAY_PRIVATE = process.env.LIQPAY_PRIVATE;
const TOKEN = process.env.TOKEN;
const CHAT_ID = process.env.CHAT_ID;

/// Надсилання на телеграм//
export const sendTelegramMessage = async (message) => {
  try {
    await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      chat_id: CHAT_ID,
      text: message,
      parse_mode: "HTML",
    });
  } catch (err) {
    console.log("Telegram error", err.response?.data || err.message);
  }
};

export const createPay = async (req, res) => {
  try {
    /// Надсилання на телеграм//

    const {
      name,
      surname,
      phone,
      email,
      deliveryType,
      region,
      city,
      warehouses,
      amount,
      items,
    } = req.body;

    const orderNumber = await getNextOrderNumber();

    //Підтягувати товар з mongo db//
    const fullItem = await Promise.all(
      items.map(async (item) => {
        const product = await Product.findById(item.productId);
        return {
          productId: item.productId,
          name: product?.name,
          variant: item.variant,
          quantity: item.quantity,
          price: item.variant?.price || product?.price || 0,
        };
      })
    );
    ///додає і оновлює дату і час mongo db
    const newOrder = await Order.create({
      orderNumber,
      name,
      surname,
      phone,
      email,
      deliveryType,
      region,
      city,
      warehouses,
      amount,
      items: fullItem,
      paid: false,
    });

    // Формуємо текст повідомлення
    const itemsText = fullItem
      .map(
        (item, i) =>
          `${i + 1}. Назва: ${item.name}, ${item.variant?.weight} г. - ${
            item.quantity
          } шт. - ${item.price || 0} грн.`
      )
      .join("\n");
    // Формуємо текст замовлення
    const message = `Замовлення №${orderNumber}
    Ім'я: ${name}
    Прізвище: ${surname}
    Телефон: ${phone}
    Email: ${email}
    Доставка: ${
      deliveryType === "np"
        ? `${region} область, Місто: ${city} , Відділення: ${warehouses}`
        : "Самовивіз м.Лубни"
    }
    Сума: ${amount} грн
    Товари: ${itemsText}`;

    await sendTelegramMessage(message);

    //Створення платежу
    const orderData = {
      version: "3",
      public_key: LIQPAY_PUBLIC,
      action: "pay",
      amount,
      currency: "UAH",
      description: `Оплата замовлення ${orderNumber}`,
      order_id: newOrder._id.toString(),
      language: "ua",
      result_url: "http://localhost:5173/products",
      server_url: "http://localhost:3000/api/liqPay/callback",
    };

    const dataStr = Buffer.from(JSON.stringify(orderData)).toString("base64");
    const singStr = LIQPAY_PRIVATE + dataStr + LIQPAY_PRIVATE;
    const signature = crypto
      .createHash("sha1")
      .update(singStr)
      .digest("base64");

    res
      .status(200)
      .json({ data: dataStr, signature, orderNumber, orderId: newOrder._id });

    const response = await axios.post(
      "https://www.liqpay.ua/api/request",
      { data, signature },
      { "Content-Type": "application/json" }
    );
    res.json(response.data);
  } catch (err) {
    console.log(err);
    res.status(500).json("Помилка створення платежу");
  }
};

export const callbackPay = async (req, res) => {
  try {
    const data = JSON.parse(
      Buffer.from(req.body.data, "base64").toString("utf8")
    );
    console.log("Callback:", data);

    const { order_id, status, amount } = data;
    console.log("Callback from liqPay: ", data);

    if (data.status === "success" || status === "sandbox") {
      const updateOrder = await Order.findByIdAndUpdate(
        { orderNumber: order_id },
        { paid: true },
        { new: true }
      );
    }

    // Очищаємо корзину користувача
    await Cart.deleteOne({ userId: updateOrder.userId });

    // Надсилаємо повідомлення у Telegram про успішну оплату
    if (updateOrder) {
      const itemsText = updateOrder.items
        ?.map(
          (item, i) =>
            `${i + 1}. ${item.name} (${item.variant.weight}) - ${
              item.quantity
            } шт. - ${item.variant.price} грн`
        )
        .join("\n");

      const message = `✅ Оплата успішна!
    Замовлення №${updateOrder.orderNumber}
       Ім'я: ${updateOrder.name}
       Прізвище: ${updateOrder.surname}
       Телефон: ${updateOrder.phone}
       Email: ${updateOrder.email}
       Доставка: ${
         data.deliveryType === "np"
           ? `${updateOrder.region}, ${updateOrder.city}, ${updateOrder.warehouse}`
           : "Самовивіз м.Лубни"
       }
       Сума: ${updateOrder.amount} грн
       Товари: ${itemsText}`;

      await sendTelegramMessage(message);
    }

    res.sendStatus(200);
  } catch (err) {
    console.log("Erorr callback:", err);
    res.sendStatus(500);
  }
};
