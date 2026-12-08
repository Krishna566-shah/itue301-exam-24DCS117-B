const crypto = require('crypto');
const express = require('express');
const Appointment = require('../models/appointment');
const Doctor = require('../models/doctor');
const auth_guard = require('../middleware/auth_guard');
const authorize = require('../middleware/authorize');
const validate_appointment = require('../middleware/validate_appointment');
const appointment_events = require('../events/appointmentEvents');
const async_handler = require('../utils/async_handler');

const router = express.Router();
const next_status = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed'
};

function make_appointment_no() {
  return `MS${Date.now()}${crypto.randomInt(1000, 10000)}`;
}

router.post('/', auth_guard, authorize('patient'), validate_appointment, async_handler(async (req, res) => {
  const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available.' });
  }

  const clash = await Appointment.findOne({
    doctorId,
    date: req.appointment_date,
    timeSlot,
    status: { $ne: 'cancelled' }
  });
  if (clash) {
    return res.status(409).json({ success: false, message: 'This doctor already has an appointment at that date and time.' });
  }

  // Never trust a fee supplied by the browser.
  const fee = visitType === 'video'
    ? Math.round(doctor.consultationFee * 0.8)
    : doctor.consultationFee;

  const appointment = await Appointment.create({
    appointmentNo: make_appointment_no(),
    patientId: req.user.id,
    doctorId,
    date: req.appointment_date,
    timeSlot,
    visitType,
    fee
  });

  const response_appointment = await Appointment.findById(appointment._id)
    .populate('doctorId', 'name specialization');

  res.status(201).json({ success: true, data: response_appointment });
  // The reminder listener runs in the background after the response has been sent.
  appointment_events.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: req.appointment_date.toISOString().slice(0, 10),
    timeSlot
  });
}));

router.get('/my', auth_guard, authorize('patient'), async_handler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .populate('doctorId', 'name specialization')
    .sort({ date: -1, createdAt: -1 });
  return res.status(200).json({ success: true, data: appointments });
}));

router.patch('/:id/cancel', auth_guard, async_handler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }
  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own appointments.' });
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
  }

  appointment.status = 'cancelled';
  await appointment.save();
  const response_appointment = await Appointment.findById(appointment._id)
    .populate('doctorId', 'name specialization');
  return res.status(200).json({ success: true, data: response_appointment });
}));

router.patch('/:id/status', auth_guard, authorize('doctor'), async_handler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: 'Appointment not found.' });
  }

  const expected_status = next_status[appointment.status];
  if (!expected_status || req.body.status !== expected_status) {
    return res.status(400).json({
      success: false,
      message: `Appointment can only move to ${expected_status || 'no further status'}.`
    });
  }

  appointment.status = expected_status;
  await appointment.save();
  return res.status(200).json({ success: true, data: appointment });
}));

module.exports = router;
