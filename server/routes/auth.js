const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const isText = (...values) => values.every((v) => typeof v === 'string' && v.trim());
const tokenFor = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!isText(name, email, password) || password.length < 6) {
    return res.status(400).json({ message: 'name, email and password (min 6 characters) required' });
  }
  if (await User.findOne({ email: email.trim().toLowerCase() })) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: tokenFor(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!isText(email, password)) return res.status(400).json({ message: 'email and password required' });
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }
  res.json({ token: tokenFor(user) });
});

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  if (!user) return res.status(401).json({ message: 'User not found' });
  res.json(user);
});

module.exports = router;
