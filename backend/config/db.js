import mongoose from 'mongoose';
import User from '../models/User.js';

/**
 * Connect to MongoDB using Mongoose
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || process.env.MongoDB_URL;

    if (!mongoURI) {
      throw new Error('MONGODB_URI environment variable is not defined');
    }

    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const userIndexes = await User.collection.indexes();
    const legacyUsernameIndex = userIndexes.find((index) => index.name === 'username_1');
    if (legacyUsernameIndex) {
      await User.collection.dropIndex('username_1');
      console.log('Removed legacy username_1 index from users collection');
    }
    
  } catch (error) {
    console.error('❌ MongoDB initial connection failed:', error.message);
    process.exit(1);
  }
};

export default connectDB;
