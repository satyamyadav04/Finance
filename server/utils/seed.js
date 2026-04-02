require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const connectDB = require("../config/db");

const seedUsers = [
  { name: "Admin User",   email: "admin@finance.com",   password: "admin123",   role: "admin" },
  { name: "Alice Analyst",email: "analyst@finance.com", password: "analyst123", role: "analyst" },
  { name: "Bob Viewer",   email: "viewer@finance.com",  password: "viewer123",  role: "viewer" },
];

const categories = ["salary", "rent", "groceries", "freelance", "utilities", "transport", "entertainment"];
const types = ["income", "expense"];

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const generateTransactions = (adminId) => {
  const transactions = [];
  for (let i = 0; i < 30; i++) {
    const type = randomFrom(types);
    transactions.push({
      amount: parseFloat((Math.random() * 5000 + 100).toFixed(2)),
      type,
      category: randomFrom(
        type === "income" ? ["salary", "freelance"] : categories.filter((c) => c !== "salary" && c !== "freelance")
      ),
      date: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000), // last 6 months
      description: `Sample ${type} transaction #${i + 1}`,
      createdBy: adminId,
    });
  }
  return transactions;
};

const seed = async () => {
  await connectDB();

  console.log("🌱 Clearing existing data...");
  await User.deleteMany({});
  await Transaction.deleteMany({});

  console.log("👤 Creating users...");
  // We use create() so pre-save hook hashes passwords
  const users = [];
  for (const u of seedUsers) {
    const user = await User.create(u);
    users.push(user);
    console.log(`   ✅ ${user.role}: ${user.email} / password: ${seedUsers.find(su => su.email === user.email).password}`);
  }

  const admin = users.find((u) => u.role === "admin");

  console.log("💰 Creating sample transactions...");
  await Transaction.insertMany(generateTransactions(admin._id));
  console.log("   ✅ 30 sample transactions created");

  console.log("\n🎉 Seed complete!\n");
  console.log("Test credentials:");
  console.log("  Admin:   admin@finance.com   / admin123");
  console.log("  Analyst: analyst@finance.com / analyst123");
  console.log("  Viewer:  viewer@finance.com  / viewer123");

  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});