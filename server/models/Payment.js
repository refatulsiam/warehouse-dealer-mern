const mongoose = require('mongoose');
const PaymentSchema = new mongoose.Schema({
  shop: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  distribution: { type: mongoose.Schema.Types.ObjectId, ref: 'Distribution', default: null },
  amount: { type: Number, required: true, min: 1 },
  method: { type: String, enum: ['cash', 'bkash', 'bank'], default: 'cash' },
  date: { type: Date, required: true, default: Date.now },
  note: { type: String, trim: true, default: '' },
}, { timestamps: true });
module.exports = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
