const express = require('express');
const Shop = require('../models/Shop');
const Distribution = require('../models/Distribution');
const Payment = require('../models/Payment');
const router = express.Router();

router.get('/', async (req, res) => {
  try { res.json(await Shop.find().sort({ name: 1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { name, owner, phone, address } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'দোকানের নাম দিন' });
    const s = await Shop.create({ name: name.trim(), owner: owner || '', phone: phone || '', address: address || '' });
    res.status(201).json(s);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const s = await Shop.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!s) return res.status(404).json({ error: 'দোকান পাওয়া যায়নি' });
    res.json(s);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Ledger per shop: total business, total paid (distribution paid + later payments), due, history
router.get('/:id/ledger', async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ error: 'দোকান পাওয়া যায়নি' });
    const dists = await Distribution.find({ shop: shop._id }).populate('items.product', 'name').sort({ date: -1 });
    const pays = await Payment.find({ shop: shop._id }).populate('distribution', 'total date').sort({ date: -1 });
    const totalBusiness = dists.reduce((s, d) => s + d.total, 0);
    const paidInDist = dists.reduce((s, d) => s + (d.paidAmount || 0), 0);
    const paidLater = pays.reduce((s, p) => s + p.amount, 0);
    const totalPaid = paidInDist + paidLater;
    res.json({
      shop,
      totalBusiness,
      totalPaid,
      due: Math.max(0, totalBusiness - totalPaid),
      distributions: dists,
      payments: pays,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
