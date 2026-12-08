const appointment_events = require('../events/appointmentEvents');

function timestamp() {
  return new Date().toISOString();
}

appointment_events.on('appointment-booked', (appointment) => {
  console.log(`[REMINDER] start ${timestamp()} ${appointment.appointmentNo}`);
  setTimeout(() => {
    try {
      console.log(`[REMINDER] done ${timestamp()} ${appointment.appointmentNo} (${appointment.doctorName}, ${appointment.date} ${appointment.timeSlot})`);
    } catch (error) {
      console.error(`[REMINDER] failed ${timestamp()}`, error.message);
    }
  }, 2000);
});
