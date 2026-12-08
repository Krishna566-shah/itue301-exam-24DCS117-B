require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connect_db = require('./config/db');
const request_logger = require('./middleware/request_logger');
const { not_found, error_handler } = require('./middleware/error_handlers');
require('./listeners/reminderListener');

const app = express();
const port = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required. Add it to backend/.env.');
}

app.use(request_logger);
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ success: true, message: 'MediSlot API is running.' });
});
app.use('/api/v1/auth', require('./routes/auth_routes'));
app.use('/api/v1/doctors', require('./routes/doctor_routes'));
app.use('/api/v1/appointments', require('./routes/appointment_routes'));

app.use(not_found);
app.use(error_handler);

connect_db()
  .then(() => {
    app.listen(port, () => console.log(`[SERVER] listening on http://localhost:${port}`));
  })
  .catch((error) => {
    console.error('[DATABASE] connection failed:', error.message);
    process.exitCode = 1;
  });
