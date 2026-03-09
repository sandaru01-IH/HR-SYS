const axios = require('axios');

// Create the first admin user
async function createAdminUser() {
  try {
    console.log('🔧 Creating first admin user...');
    
    const adminData = {
      employeeId: 'ADMIN001',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@company.com',
      password: 'admin123',
      role: 'admin',
      department: 'IT',
      position: 'System Administrator'
    };

    // Note: This will fail initially because we need to bypass auth for the first user
    // You'll need to temporarily modify the server to allow this
    console.log('📋 Admin User Details:');
    console.log('Email: admin@company.com');
    console.log('Password: admin123');
    console.log('');
    console.log('⚠️  IMPORTANT: You need to create this user manually in the database first!');
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

createAdminUser();

