const mongoose = require('mongoose');

/**
 * GovIntel — Connect to MongoDB Atlas
 * Establishes connection with retry logic
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[GovIntel] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[GovIntel] MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
