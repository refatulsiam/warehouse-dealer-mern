const express = require('express');
const Distribution = require('../models/Distribution');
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
    if (req.query.shop) q.shop = req.query.shop;
    const list = await Distribution.find(q)
      .populate('shop', 'name')
      .populate('items.product', 'name')
      .sort({ date: -1 }).limit(200);
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const d = await Distribution.findById(req.params.id).populate('shop', 'name').populate('items.product', 'name');
    if (!d) return res.status(404).json({ error: 'বিতরণ পাওয়া যায়নি' });
    res.json(d);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Dokane mal deya: stock check kore komano, total/due auto hisab
router.post('/', async (req, res) => {
  try {
    const { shop, date, items, paidAmount, note } = req.body;
    if (!shop) return res.status(400).json({ error: 'দোকান বেছে নিন' });
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'অন্তত একটি পণ্য দিন' });

    // Validate stock first - no partial updates on failure
    const clean = [];
    for (const it of items) {
      const qty = Number(it.quantity);
      if (!it.product || !qty || qty <= 0) return res.status(400).json({ error: 'প্রতিটি আইটেমে সঠিক পরিমাণ দিন' });
      const p = await Product.findById(it.product);
      if (!p) return res.status(404).json({ error: 'পণ্য পাওয়া যায়নি' });
      if (p.stock < qty) return res.status(400).json({ error: `${p.name} - স্টকে আছে ${p.stock} পিস, ${qty} পিস দেওয়া যাবে না` });
      clean.push({ product: p._id, quantity: qty, price: it.price !== undefined && it.price !== '' ? Number(it.price) : p.sellPrice });
    }
    const total = clean.reduce((s, it) => s + it.quantity * it.price, 0);
    const paid = Math.max(0, Number(paidAmount) || 0);
    if (paid > total) return res.status(400).json({ error: 'জমা টাকা মোট টাকার বেশি হতে পারবে না' });

    const dist = await Distribution.create({
      shop,
      date: date ? new Date(date + 'T12:00:00+06:00') : new Date(),
      items: clean,
      total,
      paidAmount: paid,
      due: total - paid,
      note: note || '',
    });
    for (const it of clean) {
      await Product.findByIdAndUpdate(it.product, { $inc: { stock: -it.quantity } });
    }
    res.status(201).json(await dist.populate('shop', 'name'));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
