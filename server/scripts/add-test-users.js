#!/usr/bin/env node

/**
 * Add Test Users for Different Roles
 * 
 * This script adds HR, Manager, and Employee test users
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function addTestUsers() {
  try {
    console.log('🔧 Adding test users for HR, Manager, and Employee roles...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-management');
    console.log('✅ Connected to MongoDB');
    
    // Check existing users
    const existingUsers = await User.find({});
    console.log(`📊 Found ${existingUsers.length} existing users`);
    
    // Create HR User
    let hrUser = await User.findOne({ email: 'hr@company.com' });
    if (!hrUser) {
      hrUser = new User({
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
      console.log('✅ HR user created');
    } else {
      console.log('⚠️  HR user already exists');
    }
    
    // Create Manager User
    let managerUser = await User.findOne({ email: 'manager@company.com' });
    if (!managerUser) {
      managerUser = new User({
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
      console.log('✅ Manager user created');
    } else {
      console.log('⚠️  Manager user already exists');
    }
    
    // Create Employee User
    let employeeUser = await User.findOne({ email: 'employee@company.com' });
    if (!employeeUser) {
      employeeUser = new User({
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
      console.log('✅ Employee user created');
    } else {
      console.log('⚠️  Employee user already exists');
    }
    
    console.log('');
    console.log('🎉 Test users ready!');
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
    console.error('❌ Error adding test users:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run the script
addTestUsers();

