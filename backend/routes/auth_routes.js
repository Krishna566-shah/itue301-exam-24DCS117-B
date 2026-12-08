const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const async_handler = require('../utils/async_handler');

const router = express.Router();

function create_token(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1h'
  });
}

function safe_user(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

router.post('/register', async_handler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password || !phone) {
    return res.status(400).json({ success: false, message: 'name, email, password and phone are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, message: 'password must contain at least 8 characters.' });
  }

  const hashed_password = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashed_password,
    phone,
    role: 'patient'
  });

  return res.status(201).json({
    success: true,
    message: 'Patient account created.',
    token: create_token(user),
    user: safe_user(user)
  });
}));

router.post('/login', async_handler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'email and password are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  const password_matches = user && await bcrypt.compare(password, user.password);
  if (!password_matches) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  }

  return res.status(200).json({
    success: true,
    token: create_token(user),
    user: safe_user(user)
  });
}));

module.exports = router;
