import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

await mongoose.connect(process.env.MONGODB_URI);

const email = process.env.SUPERADMIN_EMAIL.toLowerCase();
let admin = await User.findOne({ email });

if (admin) {
  admin.password = process.env.SUPERADMIN_PASSWORD; // re-hashed by the pre-save hook
  admin.role = 'superadmin';
  await admin.save();
  console.log('Superadmin password reset:', email);
} else {
  await User.create({
    name: 'Super Admin',
    email,
    password: process.env.SUPERADMIN_PASSWORD,
    role: 'superadmin',
  });
  console.log('Superadmin created:', email);
}

await mongoose.disconnect();