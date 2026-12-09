const mongoose = require('mongoose');
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  buyPrice: { type: Number, required: true, min: 0, default: 0 },
  sellPrice: { type: Number, required: true, min: 0, default: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  lowStockAt: { type: Number, default: 10, min: 0 },
}, { timestamps: true });
ProductSchema.index({ name: 1, category: 1 }, { unique: true });
module.exports = mongoose.models.Product || mongoose.model('Product', ProductSchema);
