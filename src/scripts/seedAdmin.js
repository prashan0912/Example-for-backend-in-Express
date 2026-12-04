require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/user");
const connectDB = require("../config/dbConfig");

async function seedAdmin() {
  const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in .env");
  }

  await connectDB();

  const existingUser = await User.findOne({ email: ADMIN_EMAIL });

  if (existingUser) {
    throw new Error(`User with email ${ADMIN_EMAIL} already exists`);
  }

  await User.create({
    userName: ADMIN_USERNAME,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    role: "admin",
  });

  console.log("Admin user created");
}

seedAdmin()
  .catch((error) => {
    console.error("Failed to seed admin:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
