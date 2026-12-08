require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Doctor = require('./models/doctor');
const User = require('./models/user');

const doctors = [
  { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Neha Patel', specialization: 'Neurology', consultationFee: 1200, isAvailable: false }
];

async function seed_database() {
  await mongoose.connect(process.env.MONGO_URI);
  for (const doctor_data of doctors) {
    await Doctor.updateOne(
      { name: doctor_data.name },
      { $set: doctor_data },
      { upsert: true, runValidators: true }
    );
  }

  const { SEED_DOCTOR_EMAIL, SEED_DOCTOR_PASSWORD, SEED_DOCTOR_PHONE } = process.env;
  if (SEED_DOCTOR_EMAIL && SEED_DOCTOR_PASSWORD && SEED_DOCTOR_PHONE) {
    const password = await bcrypt.hash(SEED_DOCTOR_PASSWORD, 10);
    await User.updateOne(
      { email: SEED_DOCTOR_EMAIL.toLowerCase() },
      {
        $set: {
          name: 'MediSlot Doctor',
          email: SEED_DOCTOR_EMAIL,
          password,
          phone: SEED_DOCTOR_PHONE,
          role: 'doctor'
        }
      },
      { upsert: true, runValidators: true }
    );
  }

  console.log('[SEED] doctors added or updated.');
  await mongoose.disconnect();
}

seed_database().catch(async (error) => {
  console.error('[SEED] failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
