const mongoose = require('mongoose');

async function connect_db() {
  const connection = await mongoose.connect(process.env.MONGO_URI);
  console.log(`[DATABASE] connected to ${connection.connection.name}`);
}

module.exports = connect_db;
