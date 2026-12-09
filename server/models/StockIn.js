const mongoose = require('mongoose');
const StockInSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  date: { type: Date, required: true, default: Date.now },
  note: { type: String, trim: true, default: '' },
}, { timestamps: true });
module.exports = mongoose.models.StockIn || mongoose.model('StockIn', StockInSchema);
