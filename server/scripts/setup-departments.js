#!/usr/bin/env node

/**
 * Setup Departments with Color Coding
 * 
 * This script creates departments with specific color codes
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Department = require('../models/Department');

async function setupDepartments() {
  try {
    console.log('🏢 Setting up departments with color coding...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-management');
    console.log('✅ Connected to MongoDB');
    
    const departments = [
      {
        name: 'Finance',
        color: '#2E7D32', // Green
        description: 'Financial management and accounting'
      },
      {
        name: 'IT',
        color: '#1976D2', // Blue
        description: 'Information Technology and systems'
      },
      {
        name: 'GIS & Data Analytics',
        color: '#7B1FA2', // Purple
        description: 'Geographic Information Systems and Data Analysis'
      },
      {
        name: 'HR',
        color: '#D32F2F', // Red
        description: 'Human Resources and personnel management'
      },
      {
        name: 'CORSnet',
        color: '#F57C00', // Orange
        description: 'CORS network operations and maintenance'
      },
      {
        name: 'Sales',
        color: '#388E3C', // Teal Green
        description: 'Sales and business development'
      }
    ];
    
    for (const dept of departments) {
      const existingDept = await Department.findOne({ name: dept.name });
      if (!existingDept) {
        const department = new Department(dept);
        await department.save();
        console.log(`✅ Created department: ${dept.name} (${dept.color})`);
      } else {
        console.log(`⚠️  Department already exists: ${dept.name}`);
      }
    }
    
    console.log('');
    console.log('🎨 Department Color Scheme:');
    console.log('==========================');
    departments.forEach(dept => {
      console.log(`🏢 ${dept.name}: ${dept.color}`);
    });
    
    console.log('');
    console.log('✅ Departments setup complete!');
    
  } catch (error) {
    console.error('❌ Error setting up departments:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run the script
setupDepartments();

