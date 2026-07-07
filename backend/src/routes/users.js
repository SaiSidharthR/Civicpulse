const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Issue = require('../models/Issue');
const auth = require('../middleware/auth');

router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('department');
    const myIssues = await Issue.find({ reporter: req.user._id }).sort({ createdAt: -1 }).limit(10);
    res.json({ user, myIssues });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/officers', auth, async (req, res) => {
  const officers = await User.find({ role: 'officer' }).populate('department', 'name');
  res.json(officers);
});

router.patch('/profile', auth, async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { name, phone, avatar }, { new: true });
  res.json(user);
});

module.exports = router;
