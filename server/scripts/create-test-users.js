#!/usr/bin/env node

/**
 * Create Test Users for Different Roles
 * 
 * This script creates test users for Admin, HR, Manager, and Employee roles
 * Run with: node scripts/create-test-users.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function createTestUsers() {
  try {
    console.log('🔧 Creating test users for all roles...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-management');
    console.log('✅ Connected to MongoDB');
    
    // Check if users already exist
    const existingUsers = await User.find({});
    if (existingUsers.length > 0) {
      console.log('⚠️  Users already exist! Here are the current users:');
      existingUsers.forEach(user => {
        console.log(`📧 ${user.email} (${user.role}) - ${user.firstName} ${user.lastName}`);
      });
      console.log('');
      console.log('🔄 To create fresh test users, delete existing users first.');
      process.exit(0);
    }
    
    // Create Admin User
    const adminUser = new User({
      employeeId: 'ADMIN001',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@company.com',
      password: 'admin123',
      role: 'admin',
      department: 'IT',
      position: 'System Administrator',
      leaveBalance: { annual: 30, sick: 10, personal: 5 }
    });
    await adminUser.save();
    
    // Create HR User
    const hrUser = new User({
      employeeId: 'HR001',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'hr@company.com',
      password: 'hr123',
      role: 'hr',
      department: 'Human Resources',
      position: 'HR Manager',
      leaveBalance: { annual: 25, sick: 8, personal: 4 }
    });
    await hrUser.save();
    
    // Create Manager User
    const managerUser = new User({
      employeeId: 'MGR001',
      firstName: 'John',
      lastName: 'Smith',
      email: 'manager@company.com',
      password: 'manager123',
      role: 'manager',
      department: 'Sales',
      position: 'Sales Manager',
      leaveBalance: { annual: 22, sick: 7, personal: 3 }
    });
    await managerUser.save();
    
    // Create Employee User
    const employeeUser = new User({
      employeeId: 'EMP001',
      firstName: 'Mike',
      lastName: 'Wilson',
      email: 'employee@company.com',
      password: 'employee123',
      role: 'employee',
      department: 'Sales',
      position: 'Sales Representative',
      managerId: managerUser._id,
      leaveBalance: { annual: 21, sick: 7, personal: 3 }
    });
    await employeeUser.save();
    
    console.log('🎉 Test users created successfully!');
    console.log('');
    console.log('📋 Login Credentials for Testing:');
    console.log('================================');
    console.log('');
    console.log('👑 ADMIN ACCESS:');
    console.log('📧 Email: admin@company.com');
    console.log('🔑 Password: admin123');
    console.log('🎯 Can do: Everything - Full system control');
    console.log('');
    console.log('👥 HR ACCESS:');
    console.log('📧 Email: hr@company.com');
    console.log('🔑 Password: hr123');
    console.log('🎯 Can do: Employee management, approvals, HR dashboard');
    console.log('');
    console.log('👨‍💼 MANAGER ACCESS:');
    console.log('📧 Email: manager@company.com');
    console.log('🔑 Password: manager123');
    console.log('🎯 Can do: Team oversight, approve timesheets/leaves');
    console.log('');
    console.log('👤 EMPLOYEE ACCESS:');
    console.log('📧 Email: employee@company.com');
    console.log('🔑 Password: employee123');
    console.log('🎯 Can do: Personal timesheet, leave requests, profile');
    console.log('');
    console.log('🚀 Test each role by logging in with different credentials!');
    console.log('🌐 Go to: http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Error creating test users:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run the script
createTestUsers();

