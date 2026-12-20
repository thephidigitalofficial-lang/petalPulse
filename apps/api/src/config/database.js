const mongoose = require('mongoose');

const connectDB = async () => {
  try {

    await mongoose.connect("mongodb+srv://muzammil:G%40laxy16@cluster0.kqdqsfj.mongodb.net/flowerEcommerce?retryWrites=true&w=majority&appName=Cluster0");
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
