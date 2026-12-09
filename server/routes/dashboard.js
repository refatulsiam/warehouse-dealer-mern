const express = require('express');
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const StockIn = require('../models/StockIn');
const Distribution = require('../models/Distribution');
const Payment = require('../models/Payment');
const { dayRange } = require('../utils/date');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { dateStr, start, end } = dayRange(req.query.date);

    const [todayDists, todayPays, todayStockIns, products, shops, allDists, allPays] = await Promise.all([
      Distribution.find({ date: { $gte: start, $lt: end } }),
      Payment.find({ date: { $gte: start, $lt: end } }),
      StockIn.find({ date: { $gte: start, $lt: end } }),
      Product.find(),
      Shop.find(),
      Distribution.find(),
      Payment.find(),
    ]);

    const todaySales = todayDists.reduce((s, d) => s + d.total, 0);
    const todayCollected = todayDists.reduce((s, d) => s + (d.paidAmount || 0), 0)
      + todayPays.reduce((s, p) => s + p.amount, 0);
    const todayStockInQty = todayStockIns.reduce((s, r) => s + r.quantity, 0);
    const todayDistributedQty = todayDists.reduce((s, d) => s + d.items.reduce((a, i) => a + i.quantity, 0), 0);

    const totalBusiness = allDists.reduce((s, d) => s + d.total, 0);
    const totalPaid = allDists.reduce((s, d) => s + (d.paidAmount || 0), 0)
      + allPays.reduce((s, p) => s + p.amount, 0);
    const totalDue = Math.max(0, totalBusiness - totalPaid);
    const stockValue = products.reduce((s, p) => s + p.stock * (p.buyPrice || 0), 0);
    const lowStock = products.filter((p) => p.stock <= (p.lowStockAt ?? 10))
      .map((p) => ({ _id: p._id, name: p.name, stock: p.stock, lowStockAt: p.lowStockAt }));

    res.json({
      date: dateStr,
      today: {
        sales: todaySales,
        collected: todayCollected,
        newDue: Math.max(0, todaySales - todayCollected),
        stockInQty: todayStockInQty,
        distributedQty: todayDistributedQty,
        distributionsCount: todayDists.length,
      },
      totals: {
        totalBusiness, totalPaid, totalDue, stockValue,
        totalProducts: products.length,
        totalShops: shops.length,
        totalStockQty: products.reduce((s, p) => s + p.stock, 0),
      },
      lowStock,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
