const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const list = await Product.find().populate('category', 'name').sort({ name: 1 });
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { name, category, buyPrice, sellPrice, stock, lowStockAt } = req.body;
    if (!name || !category) return res.status(400).json({ error: 'পণ্যের নাম ও ক্যাটাগরি দিন' });
    const p = await Product.create({
      name: name.trim(), category,
      buyPrice: Number(buyPrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      stock: Number(stock) || 0,
      lowStockAt: lowStockAt === undefined ? 10 : Number(lowStockAt),
    });
    res.status(201).json(await p.populate('category', 'name'));
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ error: 'এই ক্যাটাগরিতে এই পণ্য আগেই আছে' });
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, category, buyPrice, sellPrice, lowStockAt } = req.body;
    const update = {};
    if (name !== undefined) update.name = name.trim();
    if (category !== undefined) update.category = category;
    if (buyPrice !== undefined) update.buyPrice = Number(buyPrice);
    if (sellPrice !== undefined) update.sellPrice = Number(sellPrice);
    if (lowStockAt !== undefined) update.lowStockAt = Number(lowStockAt);
    const p = await Product.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).populate('category', 'name');
    if (!p) return res.status(404).json({ error: 'পণ্য পাওয়া যায়নি' });
    res.json(p);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// +/- adjust stock (e.g. +5 / -3). Stock never goes below 0.
router.post('/:id/adjust', async (req, res) => {
  try {
    const delta = Number(req.body.delta);
    if (!delta || Number.isNaN(delta)) return res.status(400).json({ error: 'সঠিক পরিমাণ দিন (+/-)' });
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ error: 'পণ্য পাওয়া যায়নি' });
    if (p.stock + delta < 0) return res.status(400).json({ error: 'স্টক ০-এর নিচে যাবে, সম্ভব নয়' });
    p.stock += delta;
    await p.save();
    res.json(await p.populate('category', 'name'));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
