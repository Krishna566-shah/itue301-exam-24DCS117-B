const express = require('express');
const Doctor = require('../models/doctor');
const auth_guard = require('../middleware/auth_guard');
const authorize = require('../middleware/authorize');
const doctor_cache = require('../utils/doctor_cache');
const async_handler = require('../utils/async_handler');

const router = express.Router();

router.get('/', async_handler(async (req, res) => {
  const cached_doctors = doctor_cache.get('doctors:all');
  if (cached_doctors) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, data: cached_doctors });
  }

  // Availability updates remove this shared key so the next request reads MongoDB.
  const doctors = await Doctor.find().select('name specialization consultationFee isAvailable');
  doctor_cache.set('doctors:all', doctors);
  res.set('X-Cache', 'MISS');
  return res.status(200).json({ success: true, data: doctors });
}));

router.patch('/:id', auth_guard, authorize('doctor'), async_handler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ success: false, message: 'Doctor not found.' });
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  doctor_cache.del('doctors:all');
  return res.status(200).json({ success: true, data: doctor });
}));

module.exports = router;
