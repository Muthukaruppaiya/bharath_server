const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('./models/Category');
const User = require('./models/User');

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');

    // Clear existing
    // await Category.deleteMany();
    // await User.deleteMany();

    // 1. Create Default Categories
    const categories = [
      { name: 'Pure Cotton', description: 'Handloomed pure cotton fabrics' },
      { name: 'Kanchipuram Silk', description: 'Traditional silk sarees' },
      { name: 'Linen Wear', description: 'Premium linen garments' },
      { name: 'Designer Suits', description: 'Ready-to-wear designer sets' }
    ];

    for (const cat of categories) {
      await Category.findOneAndUpdate({ name: cat.name }, cat, { upsert: true });
    }
    console.log('Categories seeded.');

    // 2. Create Default Admin
    const adminExists = await User.findOne({ email: 'admin@bharath.com' });
    if (!adminExists) {
      await User.create({
        name: 'Bharath Admin',
        email: 'admin@bharath.com',
        password: 'adminpassword123',
        role: 'admin'
      });
      console.log('Admin user created: admin@bharath.com / adminpassword123');
    } else {
      console.log('Admin user already exists.');
    }

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
