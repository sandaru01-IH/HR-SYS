#!/usr/bin/env node

/**
 * Add Sample Messages
 * 
 * This script adds sample messages between users for testing
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Message = require('../models/Message');

async function addSampleMessages() {
  try {
    console.log('💬 Adding sample messages...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-management');
    console.log('✅ Connected to MongoDB');
    
    // Get users
    const users = await User.find({}).select('_id firstName lastName role');
    console.log(`📋 Found ${users.length} users`);
    
    if (users.length < 2) {
      console.log('❌ Need at least 2 users to create messages');
      return;
    }
    
    // Find HR and Employee users
    const hrUser = users.find(u => u.role === 'hr');
    const employeeUser = users.find(u => u.role === 'employee');
    const managerUser = users.find(u => u.role === 'manager');
    
    if (!hrUser || !employeeUser) {
      console.log('❌ Need HR and Employee users to create messages');
      return;
    }
    
    // Sample messages
    const sampleMessages = [
      {
        senderId: employeeUser._id,
        recipientId: hrUser._id,
        message: 'Hi Sarah, I need to submit my leave request for next week. Can you help me with the process?',
        messageType: 'text',
        priority: 'medium',
        isRead: false
      },
      {
        senderId: hrUser._id,
        recipientId: employeeUser._id,
        message: 'Hello! Of course, I can help you with that. Please go to the Leave Request section and fill out the form. I\'ll review it once you submit.',
        messageType: 'text',
        priority: 'medium',
        isRead: true
      },
      {
        senderId: employeeUser._id,
        recipientId: hrUser._id,
        message: 'Thank you! I\'ve submitted the request. When can I expect to hear back?',
        messageType: 'text',
        priority: 'medium',
        isRead: false
      },
      {
        senderId: hrUser._id,
        recipientId: employeeUser._id,
        message: 'I\'ll review it by tomorrow and get back to you. The approval process usually takes 1-2 business days.',
        messageType: 'text',
        priority: 'medium',
        isRead: true
      }
    ];
    
    // Add manager messages if manager exists
    if (managerUser) {
      sampleMessages.push(
        {
          senderId: managerUser._id,
          recipientId: hrUser._id,
          message: 'Hi Sarah, I need to discuss the team\'s performance review schedule. When would be a good time?',
          messageType: 'text',
          priority: 'high',
          isRead: false
        },
        {
          senderId: hrUser._id,
          recipientId: managerUser._id,
          message: 'Hello! I\'m available this afternoon or tomorrow morning. Which works better for you?',
          messageType: 'text',
          priority: 'high',
          isRead: true
        }
      );
    }
    
    // Create messages
    for (const messageData of sampleMessages) {
      const message = new Message(messageData);
      await message.save();
      console.log(`✅ Created message: ${messageData.message.substring(0, 50)}...`);
    }
    
    console.log('');
    console.log('🎉 Sample messages added successfully!');
    console.log('');
    console.log('📱 You can now test the messaging system:');
    console.log('1. Login as HR user: hr@company.com / hr123');
    console.log('2. Login as Employee: finance.emp@company.com / employee123');
    console.log('3. Go to Messages section to see conversations');
    
  } catch (error) {
    console.error('❌ Error adding sample messages:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run the script
addSampleMessages();

