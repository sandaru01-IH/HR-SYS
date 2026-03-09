const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all users (HR/Admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { department, role, isActive } = req.query;
    let query = {};

    if (department) query.department = department;
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query)
      .populate('managerId', 'firstName lastName employeeId')
      .populate('divisionHeadId', 'firstName lastName employeeId')
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single user
router.get('/:id', auth, async (req, res) => {
  try {
    const userId = req.params.id;
    const currentUserId = req.user.userId;
    const currentUserRole = req.user.role;

    // Check permissions
    if (currentUserRole === 'employee' && userId !== currentUserId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(userId)
      .populate('managerId', 'firstName lastName employeeId email')
      .populate('divisionHeadId', 'firstName lastName employeeId email')
      .select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/:id', [
  auth,
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.params.id;
    const currentUserId = req.user.userId;
    const currentUserRole = req.user.role;

    // Check permissions
    if (currentUserRole === 'employee' && userId !== currentUserId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const allowedUpdates = ['firstName', 'lastName', 'email', 'profilePicture'];
    const updates = {};

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    // HR/Admin can update more fields
    if (['hr', 'admin'].includes(currentUserRole)) {
      const hrAllowedUpdates = ['department', 'position', 'managerId', 'divisionHeadId', 'role', 'isActive', 'leaveBalance'];
      Object.keys(req.body).forEach(key => {
        if (hrAllowedUpdates.includes(key)) {
          updates[key] = req.body[key];
        }
      });
    }

    const user = await User.findByIdAndUpdate(userId, updates, { new: true })
      .populate('managerId', 'firstName lastName employeeId')
      .populate('divisionHeadId', 'firstName lastName employeeId')
      .select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/:id/stats', auth, async (req, res) => {
  try {
    const userId = req.params.id;
    const currentUserId = req.user.userId;
    const currentUserRole = req.user.role;

    // Check permissions
    if (currentUserRole === 'employee' && userId !== currentUserId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const Timesheet = require('../models/Timesheet');
    const LeaveRequest = require('../models/LeaveRequest');

    // Get current month timesheet
    const now = new Date();
    const currentTimesheet = await Timesheet.findOne({
      employeeId: userId,
      year: now.getFullYear(),
      month: now.getMonth() + 1
    });

    // Get leave requests for current year
    const currentYear = now.getFullYear();
    const leaveRequests = await LeaveRequest.find({
      employeeId: userId,
      startDate: { $gte: new Date(currentYear, 0, 1) },
      endDate: { $lte: new Date(currentYear, 11, 31) }
    });

    const stats = {
      currentMonth: {
        totalHours: currentTimesheet?.totalHours || 0,
        totalOvertime: currentTimesheet?.totalOvertime || 0,
        workingDays: currentTimesheet?.totalWorkingDays || 0
      },
      leaveRequests: {
        total: leaveRequests.length,
        pending: leaveRequests.filter(lr => lr.status === 'pending').length,
        approved: leaveRequests.filter(lr => lr.status === 'approved').length,
        rejected: leaveRequests.filter(lr => lr.status === 'rejected').length
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

