const mongoose = require('mongoose');

const user_schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    password: { type: String, required: true, select: false },
    phone: { type: String, required: true, match: /^\d{10}$/ },
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      default: 'patient'
    }
  },
  { timestamps: true, collection: 'User' }
);

module.exports = mongoose.model('User', user_schema);
