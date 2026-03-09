#!/usr/bin/env node

/**
 * Create First Admin User
 * 
 * This script creates the first admin user in the database
 * Run with: node scripts/create-first-admin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import the User model
const User = require('../models/User');

async function createFirstAdmin() {
  try {
    console.log('🔧 Creating first admin user...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-management');
    console.log('✅ Connected to MongoDB');
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log(`📧 Email: ${existingAdmin.email}`);
      console.log('🔑 You can use the existing admin account or create a new one.');
      process.exit(0);
    }
    
    // Create admin user
    const adminUser = new User({
      employeeId: 'ADMIN001',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@company.com',
      password: 'admin123', // Will be hashed automatically
      role: 'admin',
      department: 'IT',
      position: 'System Administrator',
      leaveBalance: {
        annual: 30,
        sick: 10,
        personal: 5
      }
    });
    
    await adminUser.save();
    
    console.log('🎉 Admin user created successfully!');
    console.log('');
    console.log('📋 Login Details:');
    console.log('================');
    console.log('📧 Email: admin@company.com');
    console.log('🔑 Password: admin123');
    console.log('');
    console.log('🚀 You can now login to your HR Management System!');
    console.log('🌐 Go to: http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run the script
createFirstAdmin();

