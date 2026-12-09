const express = require('express');
const Payment = require('../models/Payment');
const { dayRange } = require('../utils/date');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const q = {};
    if (req.query.shop) q.shop = req.query.shop;
    if (req.query.date) {
      const { start, end } = dayRange(req.query.date);
      q.date = { $gte: start, $lt: end };
    }
    const list = await Payment.find(q).populate('shop', 'name').sort({ date: -1 }).limit(200);
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { shop, distribution, amount, method, date, note } = req.body;
    const amt = Number(amount);
    if (!shop) return res.status(400).json({ error: 'দোকান বেছে নিন' });
    if (!amt || amt <= 0) return res.status(400).json({ error: 'সঠিক টাকার পরিমাণ দিন' });
    if (method && !['cash', 'bkash', 'bank'].includes(method)) return res.status(400).json({ error: 'মাধ্যম cash / bkash / bank হতে হবে' });
    const p = await Payment.create({
      shop,
      distribution: distribution || null,
      amount: amt,
      method: method || 'cash',
      date: date ? new Date(date + 'T12:00:00+06:00') : new Date(),
      note: note || '',
    });
    res.status(201).json(await p.populate('shop', 'name'));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
