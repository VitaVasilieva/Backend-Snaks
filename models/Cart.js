import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  products: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },

      variant: {
        _id: String, // ID підваріанту
        weight: String, // Наприклад "50 г"
        price: Number, // Ціна за цей варіант
      },

      quantity: { type: Number },
    },
  ],
});

export default mongoose.model("Cart", cartSchema);
