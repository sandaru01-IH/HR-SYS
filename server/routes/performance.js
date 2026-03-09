const express = require('express');
const { body, validationResult } = require('express-validator');
const Performance = require('../models/Performance');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Create performance feedback
router.post('/', [
  auth,
  body('employeeId').notEmpty().withMessage('Employee ID is required'),
  body('type').isIn(['complaint', 'compliment', 'feedback', 'warning']).withMessage('Valid type is required'),
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { employeeId, type, title, description, rating } = req.body;
    const reviewerId = req.user.userId;

    // Check if employee exists
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check permissions
    const userRole = req.user.role;
    if (userRole === 'employee' && employeeId !== reviewerId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const performance = new Performance({
      employeeId,
      reviewerId,
      type,
      title,
      description,
      rating
    });

    await performance.save();

    // Populate employee and reviewer info
    await performance.populate('employeeId', 'firstName lastName employeeId department');
    await performance.populate('reviewerId', 'firstName lastName employeeId');

    res.status(201).json(performance);
  } catch (error) {
    console.error('Create performance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get performance records
router.get('/', auth, async (req, res) => {
  try {
    const { employeeId, type, status, limit = 20, page = 1 } = req.query;
    const userRole = req.user.role;
    const userId = req.user.userId;

    let query = {};

    // Filter based on user role
    if (userRole === 'employee') {
      query.employeeId = userId;
    } else if (userRole === 'manager') {
      // Get employees under this manager
      const employees = await User.find({ managerId: userId }).select('_id');
      query.employeeId = { $in: employees.map(emp => emp._id) };
    } else if (employeeId) {
      query.employeeId = employeeId;
    }

    if (type) query.type = type;
    if (status) query.status = status;

    const performance = await Performance.find(query)
      .populate('employeeId', 'firstName lastName employeeId department')
      .populate('reviewerId', 'firstName lastName employeeId')
      .populate('response.respondedBy', 'firstName lastName employeeId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Performance.countDocuments(query);

    res.json({
      performance,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get performance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single performance record
router.get('/:id', auth, async (req, res) => {
  try {
    const performanceId = req.params.id;
    const userRole = req.user.role;
    const userId = req.user.userId;

    const performance = await Performance.findById(performanceId)
      .populate('employeeId', 'firstName lastName employeeId department')
      .populate('reviewerId', 'firstName lastName employeeId')
      .populate('response.respondedBy', 'firstName lastName employeeId');

    if (!performance) {
      return res.status(404).json({ message: 'Performance record not found' });
    }

    // Check permissions
    if (userRole === 'employee' && performance.employeeId._id.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(performance);
  } catch (error) {
    console.error('Get performance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Respond to performance feedback
router.post('/:id/respond', [
  auth,
  body('message').notEmpty().withMessage('Response message is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { message } = req.body;
    const performanceId = req.params.id;
    const responderId = req.user.userId;

    const performance = await Performance.findById(performanceId);
    if (!performance) {
      return res.status(404).json({ message: 'Performance record not found' });
    }

    // Check if user can respond (employee or HR/Admin)
    const userRole = req.user.role;
    if (userRole === 'employee' && performance.employeeId.toString() !== responderId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    performance.response = {
      message,
      respondedBy: responderId,
      respondedAt: new Date()
    };

    await performance.save();

    await performance.populate('response.respondedBy', 'firstName lastName employeeId');

    res.json(performance);
  } catch (error) {
    console.error('Respond to performance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update performance status
router.put('/:id/status', [
  auth,
  body('status').isIn(['active', 'resolved', 'dismissed']).withMessage('Valid status is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status } = req.body;
    const performanceId = req.params.id;

    // Only HR/Admin can change status
    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const performance = await Performance.findByIdAndUpdate(
      performanceId,
      { status },
      { new: true }
    ).populate('employeeId', 'firstName lastName employeeId department');

    if (!performance) {
      return res.status(404).json({ message: 'Performance record not found' });
    }

    res.json(performance);
  } catch (error) {
    console.error('Update performance status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

