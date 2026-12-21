import mongoose from "mongoose";

// Reuse MongoDB connection across requests
let connectionPromise: Promise<typeof mongoose> | null = null;

const connectDatabase = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not defined");
  }

  // Already connected
  if (mongoose.connection.readyState === 1) {
    return;
  }

  // Reuse an ongoing connection or create a new one
  if (mongoose.connection.readyState !== 2 || !connectionPromise) {
    connectionPromise = mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    });
  }

  try {
    await connectionPromise;

    console.log("✅ MongoDB connected successfully");
    console.log(`📦 Database: ${mongoose.connection.name}`);
    console.log(`🔗 Host: ${mongoose.connection.host}`);
  } catch (error) {
    connectionPromise = null;

    console.error("❌ MongoDB connection failed:", error);

    throw error;
  }
};

export default connectDatabase;