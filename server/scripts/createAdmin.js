// Creates the platform ADMIN account (or upgrades an existing user to admin).
// Admins are NEVER created from the website signup form.
//
// Usage (from the server folder):
//   npm run create-admin -- --email you@example.com --name "Learnova Admin" --password "StrongPass@123"
// or set ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD in server/.env and run: npm run create-admin
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
};

const email = String(arg("email") || process.env.ADMIN_EMAIL || "").trim().toLowerCase();
const name = String(arg("name") || process.env.ADMIN_NAME || "Learnova Admin").trim();
const password = String(arg("password") || process.env.ADMIN_PASSWORD || "");

const run = async () => {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Give a valid --email");
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in server/.env");

  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = "admin";
    existing.isVerified = true;
    existing.verificationToken = undefined;
    existing.isBlocked = false;
    if (password) {
      if (password.length < 8) throw new Error("Admin password must be at least 8 characters");
      existing.password = await bcrypt.hash(password, 10);
    }
    await existing.save();
    console.log(`✔ ${email} is now an ADMIN${password ? " (password updated)" : ""}.`);
  } else {
    if (password.length < 8) throw new Error("Give --password (at least 8 characters) for a new admin");
    await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: "admin",
      isVerified: true,
    });
    console.log(`✔ Admin account created: ${email}`);
  }
};

run()
  .catch((err) => {
    console.error("✖", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
