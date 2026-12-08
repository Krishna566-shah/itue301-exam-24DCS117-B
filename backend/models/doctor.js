const mongoose = require('mongoose');

const doctor_schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    specialization: { type: String, required: true, trim: true, maxlength: 100 },
    consultationFee: { type: Number, required: true, min: 100, max: 5000 },
    isAvailable: { type: Boolean, default: true }
  },
  { timestamps: true, collection: 'Doctor' }
);

module.exports = mongoose.model('Doctor', doctor_schema);
