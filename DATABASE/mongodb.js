import mongoose from "mongoose";
import { DATABASE_URI } from "../config/env.js";

if (!DATABASE_URI) {
  throw new Error("Please define DATABASE_URI in your environment variables.");
}

const connectDB = async () => {
  try {
    await mongoose.connect(DATABASE_URI); // use the imported env variable
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("Error connecting to MongoDB:", err.message);
  }
};

// ✅ Use ESM export only
export default connectDB;
