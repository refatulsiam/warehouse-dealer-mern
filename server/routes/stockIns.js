const express = require('express');
const StockIn = require('../models/StockIn');
const Product = require('../models/Product');
const { dayRange } = require('../utils/date');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const q = {};
    if (req.query.date) {
      const { start, end } = dayRange(req.query.date);
      q.date = { $gte: start, $lt: end };
    }
    const limit = Math.min(200, Number(req.query.limit) || 100);
    const list = await StockIn.find(q).populate('product', 'name').sort({ date: -1 }).limit(limit);
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Company theke stock ana: StockIn record + product.stock barano
router.post('/', async (req, res) => {
  try {
    const { product, quantity, date, note } = req.body;
    const qty = Number(quantity);
    if (!product || !qty || qty <= 0) return res.status(400).json({ error: 'পণ্য ও সঠিক পরিমাণ দিন' });
    const p = await Product.findById(product);
    if (!p) return res.status(404).json({ error: 'পণ্য পাওয়া যায়নি' });
    const rec = await StockIn.create({
      product, quantity: qty,
      date: date ? new Date(date + 'T12:00:00+06:00') : new Date(),
      note: note || '',
    });
    p.stock += qty;
    await p.save();
    res.status(201).json(await rec.populate('product', 'name'));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
