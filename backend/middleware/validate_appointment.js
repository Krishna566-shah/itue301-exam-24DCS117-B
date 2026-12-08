const mongoose = require('mongoose');
const allowed_slots = require('../constants/time_slots');

function validate_appointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId must be a valid MongoDB ObjectId.' });
  }

  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ success: false, message: 'date must use YYYY-MM-DD format.' });
  }

  const date_parts = date.split('-').map(Number);
  const appointment_date = new Date(Date.UTC(date_parts[0], date_parts[1] - 1, date_parts[2]));
  if (
    appointment_date.getUTCFullYear() !== date_parts[0] ||
    appointment_date.getUTCMonth() !== date_parts[1] - 1 ||
    appointment_date.getUTCDate() !== date_parts[2]
  ) {
    return res.status(400).json({ success: false, message: 'date is not a valid calendar date.' });
  }

  const today_utc = new Date();
  today_utc.setUTCHours(0, 0, 0, 0);
  if (appointment_date < today_utc) {
    return res.status(400).json({ success: false, message: 'date cannot be in the past.' });
  }

  if (!allowed_slots.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'timeSlot is not an allowed appointment slot.' });
  }

  if (visitType !== undefined && !['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'visitType must be in-person or video.' });
  }

  req.appointment_date = appointment_date;
  return next();
}

module.exports = validate_appointment;
