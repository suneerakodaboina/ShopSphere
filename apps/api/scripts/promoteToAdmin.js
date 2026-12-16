
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const promoteToAdmin = async () => {
  try {
    const email = process.argv[2];

    await connectDB();

    if (!email) {
      const users = await User.find().select("name email role");

      console.log("\nRegistered ShopSphere accounts:");

      if (users.length === 0) {
        console.log("No accounts found. Register an account first.");
      } else {
        users.forEach((user, index) => {
          console.log(`${index + 1}. ${user.name} | ${user.email} | ${user.role}`);
        });
      }

      return;
    }

    const user = await User.findOneAndUpdate(
      { email: email.trim().toLowerCase() },
      { role: "admin" },
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!user) {
      console.log("No account found with that email.");
      return;
    }

    console.log("\nAdmin account created successfully!");
    console.log("Name:", user.name);
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } catch (error) {
    console.error("Admin promotion failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

promoteToAdmin();
