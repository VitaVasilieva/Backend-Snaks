import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    name: String,
    surname: String,
    phone: Number,
    email: String,
    deliveryType: String,
    region: String,
    city: String,
    warehouses: String,
    amount: Number,
    paid: { type: Boolean, default: false },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        variant: {
          weight: String,
          price: Number,
        },
        quantity: Number,
      },
    ],
  },
  { timestamps: true } //додає і оновлює дату і час
);
const Order = mongoose.model("Order", orderSchema);
export default Order;
