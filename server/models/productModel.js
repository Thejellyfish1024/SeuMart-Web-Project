import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    _type: { type: String },
    name: { type: String, required: true },
    images: [{ type: String, required: true }],
    price: { type: Number, required: true },
    discountedPercentage: { type: Number, default: 10 },
    stock: { type: Number, default: 0 },
    soldQuantity: { type: Number, default: 0 },
    category: { type: String, required: true },
    brand: { type: String },
    badge: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    offer: { type: Boolean, default: false },
    description: { type: String, required: true },
    tags: [{ type: String }],
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "seller",
      required: true,
    },
  },
  { timestamps: true }
);

const productModel =
  mongoose.models.Product || mongoose.model("product", productSchema);

export default productModel;
