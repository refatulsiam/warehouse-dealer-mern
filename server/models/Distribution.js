const mongoose = require('mongoose');
const ItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 }, // sell price at time of distribution
}, { _id: false });
const DistributionSchema = new mongoose.Schema({
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  date: { type: Date, required: true, default: Date.now },
  items: { type: [ItemSchema], required: true, validate: [(v) => v.length > 0, 'At least one item is required'] },
  total: { type: Number, required: true, min: 0 },
  paidAmount: { type: Number, default: 0, min: 0 },
  due: { type: Number, default: 0, min: 0 },
  note: { type: String, trim: true, default: '' },
}, { timestamps: true });
module.exports = mongoose.models.Distribution || mongoose.model('Distribution', DistributionSchema);
