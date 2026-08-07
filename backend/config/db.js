import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_coffee', {
      serverSelectionTimeoutMS: 3000 // Timeout quickly so fallback is responsive
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.dbConnected = true;
  } catch (error) {
    console.log('--------------------------------------------------');
    console.log(`⚠️  MongoDB connection failed: ${error.message}`);
    console.log('🚀 Sathyabama Cafe is running in DEMO IN-MEMORY mode.');
    console.log('   All data changes will be saved in memory.');
    console.log('--------------------------------------------------');
    global.dbConnected = false;
  }
};

export default connectDB;
