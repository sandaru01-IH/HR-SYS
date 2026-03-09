const express = require('express');
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Send message
router.post('/send', [
  auth,
  body('recipientId').notEmpty().withMessage('Recipient is required'),
  body('message').notEmpty().withMessage('Message is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { recipientId, message, priority = 'medium', messageType = 'text' } = req.body;
    const senderId = req.user.userId;

    // Check if recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient not found' });
    }

    const newMessage = new Message({
      senderId,
      recipientId,
      message,
      messageType,
      priority
    });

    await newMessage.save();

    // Populate sender info for response
    await newMessage.populate('senderId', 'firstName lastName employeeId');

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get messages for current user
router.get('/', auth, async (req, res) => {
  try {
    const { conversationWith, limit = 50, page = 1 } = req.query;
    const userId = req.user.userId;

    let query = {
      $or: [
        { senderId: userId },
        { recipientId: userId }
      ]
    };

    if (conversationWith) {
      query = {
        $or: [
          { senderId: userId, recipientId: conversationWith },
          { senderId: conversationWith, recipientId: userId }
        ]
      };
    }

    const messages = await Message.find(query)
      .populate('senderId', 'firstName lastName employeeId profilePicture')
      .populate('recipientId', 'firstName lastName employeeId profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments(query);

    res.json(messages.reverse()); // Show oldest first
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get conversations list
router.get('/conversations', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get all messages for this user
    const messages = await Message.find({
      $or: [
        { senderId: userId },
        { recipientId: userId }
      ]
    })
    .populate('senderId', 'firstName lastName employeeId profilePicture role')
    .populate('recipientId', 'firstName lastName employeeId profilePicture role')
    .sort({ createdAt: -1 });

    // Group by conversation partner
    const conversationMap = new Map();

    messages.forEach(message => {
      const partnerId = message.senderId._id.toString() === userId 
        ? message.recipientId._id.toString() 
        : message.senderId._id.toString();
      
      const partner = message.senderId._id.toString() === userId 
        ? message.recipientId 
        : message.senderId;

      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          _id: partnerId,
          user: partner,
          lastMessage: message,
          unreadCount: 0
        });
      }

      // Count unread messages
      if (message.recipientId._id.toString() === userId && !message.isRead) {
        conversationMap.get(partnerId).unreadCount++;
      }
    });

    const conversations = Array.from(conversationMap.values());

    res.json(conversations);
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark message as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    const messageId = req.params.id;
    const userId = req.user.userId;

    const message = await Message.findOneAndUpdate(
      { _id: messageId, recipientId: userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({ message: 'Message marked as read' });
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark all messages as read
router.put('/conversation/:userId/read-all', auth, async (req, res) => {
  try {
    const conversationUserId = req.params.userId;
    const currentUserId = req.user.userId;

    await Message.updateMany(
      {
        $or: [
          { senderId: conversationUserId, recipientId: currentUserId },
          { senderId: currentUserId, recipientId: conversationUserId }
        ],
        isRead: false
      },
      { isRead: true, readAt: new Date() }
    );

    res.json({ message: 'All messages marked as read' });
  } catch (error) {
    console.error('Mark all messages read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get unread message count
router.get('/unread-count', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const count = await Message.countDocuments({
      recipientId: userId,
      isRead: false
    });

    res.json({ count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
