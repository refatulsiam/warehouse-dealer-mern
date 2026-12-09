const express = require('express');
const cors = require('cors');
const { connectDB } = require('./utils/db');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB before every API request (cached on Vercel, see utils/db.js)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (e) {
    res.status(500).json({ error: 'ডেটাবেজে সংযোগ হয়নি: ' + e.message });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true, time: new Date().toISOString() }));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/products', require('./routes/products'));
app.use('/api/shops', require('./routes/shops'));
app.use('/api/stock-ins', require('./routes/stockIns'));
app.use('/api/distributions', require('./routes/distributions'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/seed', require('./routes/seed'));

// 404 for unknown /api routes
app.use('/api', (req, res) => res.status(404).json({ error: 'API route পাওয়া যায়নি: ' + req.path }));

// Generic error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'সার্ভার সমস্যা হয়েছে' });
});

module.exports = app;
