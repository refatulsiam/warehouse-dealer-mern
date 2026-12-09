const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const StockIn = require('../models/StockIn');
const router = express.Router();

// POST /api/seed/demo - adds clearly-labelled DEMO data only if DB is empty.
// Never overwrites real data. Use it to test the app, delete demo rows later if needed.
router.post('/demo', async (req, res) => {
  try {
    const existing = await Product.countDocuments();
    if (existing > 0) return res.status(400).json({ error: 'ডেটাবেজে আগেই পণ্য আছে, ডেমো ডেটা যোগ করা হয়নি' });

    const cat1 = await Category.create({ name: 'ডেমো - বিস্কুট' });
    const cat2 = await Category.create({ name: 'ডেমো - সাবান' });
    const p1 = await Product.create({ name: 'ডেমো বিস্কুট ২০০ গ্রাম', category: cat1._id, buyPrice: 20, sellPrice: 28, stock: 0, lowStockAt: 20 });
    const p2 = await Product.create({ name: 'ডেমো সাবান ১০০ গ্রাম', category: cat2._id, buyPrice: 35, sellPrice: 45, stock: 0, lowStockAt: 20 });
    await StockIn.create({ product: p1._id, quantity: 200, date: new Date(), note: 'ডেমো - কোম্পানি থেকে আনা' });
    await StockIn.create({ product: p2._id, quantity: 200, date: new Date(), note: 'ডেমো - কোম্পানি থেকে আনা' });
    p1.stock = 200; p2.stock = 200;
    await p1.save(); await p2.save();
    const s1 = await Shop.create({ name: 'ডেমো দোকান - রহিম স্টোর', owner: 'রহিম', phone: '01XXXXXXXXX', address: 'বাজার' });
    await Shop.create({ name: 'ডেমো দোকান - করিম স্টোর', owner: 'করিম', phone: '01XXXXXXXXX', address: 'বাজার' });
    res.json({ ok: true, message: 'ডেমো ডেটা যোগ হয়েছে', shops: [s1.name] });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
