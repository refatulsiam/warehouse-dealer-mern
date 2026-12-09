const express = require('express');
const Distribution = require('../models/Distribution');
const Payment = require('../models/Payment');
const StockIn = require('../models/StockIn');
const { todayDhaka, dayRange, addDays } = require('../utils/date');
const router = express.Router();

// GET /api/reports/daily?days=7&end=YYYY-MM-DD
// One row per day: stockInQty, sales, collected, newDue, distributionsCount
router.get('/daily', async (req, res) => {
  try {
    const days = Math.min(90, Math.max(1, Number(req.query.days) || 7));
    const endStr = req.query.end && /^\d{4}-\d{2}-\d{2}$/.test(req.query.end) ? req.query.end : todayDhaka();
    const rows = [];
    for (let i = days - 1; i >= 0; i--) {
      const dateStr = addDays(endStr, -i);
      const { start, end } = dayRange(dateStr);
      const [dists, pays, stockIns] = await Promise.all([
        Distribution.find({ date: { $gte: start, $lt: end } }),
        Payment.find({ date: { $gte: start, $lt: end } }),
        StockIn.find({ date: { $gte: start, $lt: end } }),
      ]);
      const sales = dists.reduce((s, d) => s + d.total, 0);
      const collected = dists.reduce((s, d) => s + (d.paidAmount || 0), 0) + pays.reduce((s, p) => s + p.amount, 0);
      rows.push({
        date: dateStr,
        sales,
        collected,
        newDue: Math.max(0, sales - collected),
        stockInQty: stockIns.reduce((s, r) => s + r.quantity, 0),
        distributedQty: dists.reduce((s, d) => s + d.items.reduce((a, it) => a + it.quantity, 0), 0),
        distributionsCount: dists.length,
      });
    }
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
