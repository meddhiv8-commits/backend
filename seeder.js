const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/healthyus');
        console.log('MongoDB Connected for Seeding');
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

const seedAdmin = async () => {
    await connectDB();
    try {
        const adminData = {
            name: 'Super Admin',
            email: 'admin@healthyus.com',
            password: 'password123',
            role: 'Admin',
            tier: 'VIP',
            weightGoals: { goal: 'gain', currentWeight: 80, targetWeight: 85 }
        };

        const existingAdmin = await User.findOne({ email: adminData.email });
        if (existingAdmin) {
            console.log('Success! The Admin account already exists (admin@healthyus.com).');
            process.exit();
        }

        await User.create(adminData);
        console.log('🚀 Admin VIP Account Created Successfully!');
        console.log('--------------------------------------------------');
        console.log('Email:    admin@healthyus.com');
        console.log('Password: password123');
        console.log('--------------------------------------------------');
        
        process.exit();
    } catch (error) {
        console.error('Seeder encountered an error: ', error);
        process.exit(1);
    }
};

seedAdmin();
