#!/usr/bin/env node

/**
 * Complete HR System Setup
 * 
 * This script sets up the complete HR system with departments, users, and sample data
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Department = require('../models/Department');

async function setupCompleteSystem() {
  try {
    console.log('🚀 Setting up complete HR Management System...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-management');
    console.log('✅ Connected to MongoDB');
    
    // Setup departments
    console.log('🏢 Setting up departments...');
    const departments = [
      { name: 'Finance', color: '#2E7D32', description: 'Financial management and accounting' },
      { name: 'IT', color: '#1976D2', description: 'Information Technology and systems' },
      { name: 'GIS & Data Analytics', color: '#7B1FA2', description: 'Geographic Information Systems and Data Analysis' },
      { name: 'HR', color: '#D32F2F', description: 'Human Resources and personnel management' },
      { name: 'CORSnet', color: '#F57C00', description: 'CORS network operations and maintenance' },
      { name: 'Sales', color: '#388E3C', description: 'Sales and business development' }
    ];
    
    const departmentMap = {};
    for (const dept of departments) {
      let department = await Department.findOne({ name: dept.name });
      if (!department) {
        department = new Department(dept);
        await department.save();
        console.log(`✅ Created department: ${dept.name}`);
      } else {
        console.log(`⚠️  Department already exists: ${dept.name}`);
      }
      departmentMap[dept.name] = department._id;
    }
    
    // Create users for each role and department
    console.log('👥 Creating comprehensive user base...');
    
    const users = [
      // Admin
      {
        employeeId: 'ADMIN001',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@company.com',
        password: 'admin123',
        role: 'admin',
        department: 'IT',
        position: 'System Administrator',
        leaveBalance: { annual: 30, sick: 10, personal: 5 }
      },
      
      // HR Users
      {
        employeeId: 'HR001',
        firstName: 'Sarah',
        lastName: 'Johnson',
        email: 'hr@company.com',
        password: 'hr123',
        role: 'hr',
        department: 'HR',
        position: 'HR Manager',
        leaveBalance: { annual: 25, sick: 8, personal: 4 }
      },
      {
        employeeId: 'HR002',
        firstName: 'Michael',
        lastName: 'Brown',
        email: 'hr2@company.com',
        password: 'hr123',
        role: 'hr',
        department: 'HR',
        position: 'HR Specialist',
        leaveBalance: { annual: 22, sick: 7, personal: 3 }
      },
      
      // Finance Department
      {
        employeeId: 'FIN001',
        firstName: 'John',
        lastName: 'Smith',
        email: 'finance.manager@company.com',
        password: 'manager123',
        role: 'manager',
        department: 'Finance',
        position: 'Finance Manager',
        leaveBalance: { annual: 22, sick: 7, personal: 3 }
      },
      {
        employeeId: 'FIN002',
        firstName: 'Emily',
        lastName: 'Davis',
        email: 'finance.emp@company.com',
        password: 'employee123',
        role: 'employee',
        department: 'Finance',
        position: 'Accountant',
        managerId: null, // Will be set after manager is created
        leaveBalance: { annual: 21, sick: 7, personal: 3 }
      },
      
      // IT Department
      {
        employeeId: 'IT001',
        firstName: 'David',
        lastName: 'Wilson',
        email: 'it.manager@company.com',
        password: 'manager123',
        role: 'manager',
        department: 'IT',
        position: 'IT Manager',
        leaveBalance: { annual: 22, sick: 7, personal: 3 }
      },
      {
        employeeId: 'IT002',
        firstName: 'Lisa',
        lastName: 'Anderson',
        email: 'it.emp@company.com',
        password: 'employee123',
        role: 'employee',
        department: 'IT',
        position: 'Software Developer',
        managerId: null, // Will be set after manager is created
        leaveBalance: { annual: 21, sick: 7, personal: 3 }
      },
      
      // GIS & Data Analytics Department
      {
        employeeId: 'GIS001',
        firstName: 'Robert',
        lastName: 'Taylor',
        email: 'gis.manager@company.com',
        password: 'manager123',
        role: 'manager',
        department: 'GIS & Data Analytics',
        position: 'GIS Manager',
        leaveBalance: { annual: 22, sick: 7, personal: 3 }
      },
      {
        employeeId: 'GIS002',
        firstName: 'Jennifer',
        lastName: 'Martinez',
        email: 'gis.emp@company.com',
        password: 'employee123',
        role: 'employee',
        department: 'GIS & Data Analytics',
        position: 'Data Analyst',
        managerId: null, // Will be set after manager is created
        leaveBalance: { annual: 21, sick: 7, personal: 3 }
      },
      
      // CORSnet Department
      {
        employeeId: 'CORS001',
        firstName: 'William',
        lastName: 'Garcia',
        email: 'cors.manager@company.com',
        password: 'manager123',
        role: 'manager',
        department: 'CORSnet',
        position: 'CORS Manager',
        leaveBalance: { annual: 22, sick: 7, personal: 3 }
      },
      {
        employeeId: 'CORS002',
        firstName: 'Amanda',
        lastName: 'Rodriguez',
        email: 'cors.emp@company.com',
        password: 'employee123',
        role: 'employee',
        department: 'CORSnet',
        position: 'Network Technician',
        managerId: null, // Will be set after manager is created
        leaveBalance: { annual: 21, sick: 7, personal: 3 }
      },
      
      // Sales Department
      {
        employeeId: 'SALES001',
        firstName: 'Christopher',
        lastName: 'Lee',
        email: 'sales.manager@company.com',
        password: 'manager123',
        role: 'manager',
        department: 'Sales',
        position: 'Sales Manager',
        leaveBalance: { annual: 22, sick: 7, personal: 3 }
      },
      {
        employeeId: 'SALES002',
        firstName: 'Jessica',
        lastName: 'White',
        email: 'sales.emp@company.com',
        password: 'employee123',
        role: 'employee',
        department: 'Sales',
        position: 'Sales Representative',
        managerId: null, // Will be set after manager is created
        leaveBalance: { annual: 21, sick: 7, personal: 3 }
      }
    ];
    
    // Create users
    const createdUsers = {};
    for (const userData of users) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        createdUsers[userData.employeeId] = user;
        console.log(`✅ Created user: ${userData.firstName} ${userData.lastName} (${userData.role})`);
      } else {
        createdUsers[userData.employeeId] = existingUser;
        console.log(`⚠️  User already exists: ${userData.firstName} ${userData.lastName}`);
      }
    }
    
    // Set manager relationships
    console.log('🔗 Setting up manager relationships...');
    const managerMappings = [
      { employee: 'FIN002', manager: 'FIN001' },
      { employee: 'IT002', manager: 'IT001' },
      { employee: 'GIS002', manager: 'GIS001' },
      { employee: 'CORS002', manager: 'CORS001' },
      { employee: 'SALES002', manager: 'SALES001' }
    ];
    
    for (const mapping of managerMappings) {
      if (createdUsers[mapping.employee] && createdUsers[mapping.manager]) {
        createdUsers[mapping.employee].managerId = createdUsers[mapping.manager]._id;
        await createdUsers[mapping.employee].save();
        console.log(`✅ Set ${mapping.employee} under ${mapping.manager}`);
      }
    }
    
    console.log('');
    console.log('🎉 Complete HR System Setup Complete!');
    console.log('');
    console.log('📋 Login Credentials for Testing:');
    console.log('================================');
    console.log('');
    console.log('👑 ADMIN ACCESS:');
    console.log('📧 Email: admin@company.com');
    console.log('🔑 Password: admin123');
    console.log('🎯 Full system control');
    console.log('');
    console.log('👥 HR ACCESS:');
    console.log('📧 Email: hr@company.com');
    console.log('🔑 Password: hr123');
    console.log('🎯 Employee management, approvals, HR dashboard');
    console.log('');
    console.log('👨‍💼 MANAGER ACCESS (Finance):');
    console.log('📧 Email: finance.manager@company.com');
    console.log('🔑 Password: manager123');
    console.log('🎯 Team oversight, approve timesheets/leaves');
    console.log('');
    console.log('👨‍💼 MANAGER ACCESS (IT):');
    console.log('📧 Email: it.manager@company.com');
    console.log('🔑 Password: manager123');
    console.log('🎯 Team oversight, approve timesheets/leaves');
    console.log('');
    console.log('👤 EMPLOYEE ACCESS (Finance):');
    console.log('📧 Email: finance.emp@company.com');
    console.log('🔑 Password: employee123');
    console.log('🎯 Personal timesheet, leave requests, profile');
    console.log('');
    console.log('👤 EMPLOYEE ACCESS (IT):');
    console.log('📧 Email: it.emp@company.com');
    console.log('🔑 Password: employee123');
    console.log('🎯 Personal timesheet, leave requests, profile');
    console.log('');
    console.log('🎨 Department Color Scheme:');
    console.log('==========================');
    departments.forEach(dept => {
      console.log(`🏢 ${dept.name}: ${dept.color}`);
    });
    console.log('');
    console.log('🚀 Your complete HR Management System is ready!');
    console.log('🌐 Go to: http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Error setting up complete system:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run the script
setupCompleteSystem();

