const mongoose = require('mongoose');
const ShopSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  owner: { type: String, trim: true, default: '' },
  phone: { type: String, trim: true, default: '' },
  address: { type: String, trim: true, default: '' },
}, { timestamps: true });
module.exports = mongoose.models.Shop || mongoose.model('Shop', ShopSchema);
