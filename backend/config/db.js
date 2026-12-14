require('dotenv').config();

const mongoose = require('mongoose');

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('Add MONGO_URI in env.');
  }

  await mongoose.connect(process.env.MONGO_URI);
}

module.exports = connectDB;
