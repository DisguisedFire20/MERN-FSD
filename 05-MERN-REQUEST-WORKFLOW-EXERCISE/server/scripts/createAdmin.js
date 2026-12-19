require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../model/userSchema');

async function main() {
  const required = ['MONGO_URI', 'ADMIN_NAME', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'ADMIN_AGE'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
  await mongoose.connect(process.env.MONGO_URI);
  if (await User.exists({ role: 'ADMIN' })) throw new Error('An ADMIN already exists');
  await User.create({ name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, age: Number(process.env.ADMIN_AGE), role: 'ADMIN' });
  console.log('ADMIN account created successfully');
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
