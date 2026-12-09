const express = require('express');
const Category = require('../models/Category');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const list = await Category.find().sort({ name: 1 });
    res.json(list);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'ক্যাটাগরির নাম দিন' });
    const cat = await Category.create({ name: name.trim() });
    res.status(201).json(cat);
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ error: 'এই ক্যাটাগরি আগেই আছে' });
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
