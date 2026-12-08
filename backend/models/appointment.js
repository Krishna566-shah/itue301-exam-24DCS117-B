const mongoose = require('mongoose');
const time_slots = require('../constants/time_slots');

const appointment_schema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: true, unique: true },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true
    },
    date: { type: Date, required: true },
    timeSlot: { type: String, enum: time_slots, required: true },
    visitType: {
      type: String,
      enum: ['in-person', 'video'],
      default: 'in-person'
    },
    fee: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked'
    }
  },
  { timestamps: true, collection: 'Appointment' }
);

appointment_schema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointment_schema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointment_schema);
