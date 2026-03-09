#!/usr/bin/env node

/**
 * Email Configuration Tester
 * 
 * This script tests your email configuration
 * Run with: node test-email.js
 */

require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmailConfiguration() {
  console.log('📧 Testing Email Configuration...');
  console.log('='.repeat(50));
  
  // Check if required environment variables are set
  const requiredVars = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.log('❌ Missing required environment variables:');
    missingVars.forEach(varName => console.log(`   - ${varName}`));
    console.log('');
    console.log('💡 Please set these in your .env file');
    return;
  }
  
  console.log('✅ Environment variables found');
  console.log(`📮 Host: ${process.env.EMAIL_HOST}`);
  console.log(`🔌 Port: ${process.env.EMAIL_PORT}`);
  console.log(`👤 User: ${process.env.EMAIL_USER}`);
  console.log('');
  
  try {
    // Create transporter
    const transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    
    console.log('🔄 Testing connection...');
    
    // Verify connection
    await transporter.verify();
    console.log('✅ Email connection successful!');
    console.log('');
    
    // Send test email
    console.log('📤 Sending test email...');
    const testEmail = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Send to yourself
      subject: 'HR System - Email Test',
      html: `
        <h2>🎉 Email Configuration Successful!</h2>
        <p>Your HR Management System email configuration is working correctly.</p>
        <p><strong>Test Details:</strong></p>
        <ul>
          <li>Host: ${process.env.EMAIL_HOST}</li>
          <li>Port: ${process.env.EMAIL_PORT}</li>
          <li>User: ${process.env.EMAIL_USER}</li>
          <li>Time: ${new Date().toLocaleString()}</li>
        </ul>
        <p>You can now receive notifications from your HR system!</p>
      `
    };
    
    const info = await transporter.sendMail(testEmail);
    console.log('✅ Test email sent successfully!');
    console.log(`📧 Message ID: ${info.messageId}`);
    console.log('');
    console.log('🎯 Your email configuration is ready for the HR system!');
    
  } catch (error) {
    console.log('❌ Email configuration failed:');
    console.log('');
    console.log('🔍 Error Details:');
    console.log(error.message);
    console.log('');
    console.log('💡 Common Solutions:');
    console.log('   - For Gmail: Enable 2FA and use App Password');
    console.log('   - Check your email credentials');
    console.log('   - Verify SMTP settings');
    console.log('   - Check firewall/antivirus settings');
  }
}

// Run the test
if (require.main === module) {
  testEmailConfiguration();
}

module.exports = testEmailConfiguration;

