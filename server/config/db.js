const mongoose = require("mongoose");
const User = require("../models/User");

const seedUsers = [
  { name: "Admin User", email: "admin@finance.com", password: "admin123", role: "admin" },
  { name: "Alice Analyst", email: "analyst@finance.com", password: "analyst123", role: "analyst" },
  { name: "Bob Viewer", email: "viewer@finance.com", password: "viewer123", role: "viewer" },
];

const startInMemoryMongo = async () => {
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const mongoServer = await MongoMemoryServer.create();
  console.log(`⚠️ In-memory MongoDB started at ${mongoServer.getUri()}`);
  return mongoServer.getUri();
};

const seedDemoUsers = async () => {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create(seedUsers);
    console.log("🌱 Demo users seeded: admin@finance.com / admin123, analyst@finance.com / analyst123, viewer@finance.com / viewer123");
  }
};

const connectDB = async () => {
  let mongoURI = process.env.MONGO_URI;

  const connect = async (uri) => {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  };

  try {
    if (!mongoURI && process.env.NODE_ENV === "development") {
      console.log("⚠️ No MONGO_URI found. Starting in-memory MongoDB for development...");
      mongoURI = await startInMemoryMongo();
    }

    if (!mongoURI) {
      throw new Error("Missing MongoDB connection string.");
    }

    await connect(mongoURI);
    await seedDemoUsers();
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);

    if (process.env.NODE_ENV === "development") {
      try {
        console.log("⚠️ Falling back to in-memory MongoDB for development...");
        const memoryUri = await startInMemoryMongo();
        await connect(memoryUri);
        await seedDemoUsers();
        return;
      } catch (fallbackError) {
        console.error(`❌ In-memory MongoDB Error: ${fallbackError.message}`);
      }
    }

    process.exit(1);
  }
};

module.exports = connectDB;