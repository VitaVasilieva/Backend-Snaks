import mongoose from "mongoose";
const variantSchema = new mongoose.Schema({
  weight: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    image: { type: String },
    price: {
      type: Number,
      required: false,
    },
    category: {
      type: String,
      required: true,
      enum: ["М'ясо сушене", "Ковбаски", "Пастила"],
    },
    variants: [variantSchema],
  },
  { timestamps: true } ///щоб видно коли створили товар
);

const Product = mongoose.model("Product", productSchema);
export default Product;
