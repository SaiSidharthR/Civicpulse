const express = require('express');
const router = express.Router();
const Department = require('../models/Department');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  const departments = await Department.find({ isActive: true }).populate('head', 'name email');
  res.json(departments);
});

router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') return res.status(403).json({ message: 'Forbidden' });
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
