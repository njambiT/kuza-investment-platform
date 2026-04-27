require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/UserModel');   // capital U

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ email: 'admin@kuza.com' });
    if (existing) {
      console.log('Admin already exists');
      process.exit();
    }

    const hashed = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@kuza.com',
      password: hashed,
      role: 'admin',
    });

    console.log('Admin user created:', admin.email, 'with role:', admin.role);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdmin();