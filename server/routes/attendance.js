const express = require('express');
const { body, validationResult } = require('express-validator');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Check in/out for employee
router.post('/checkin', [
  auth,
  body('location').isIn(['office', 'remote', 'field']).withMessage('Valid location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { location, coordinates } = req.body;
    const employeeId = req.user.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let attendance = await Attendance.findOne({
      employeeId,
      date: today
    });

    const currentTime = new Date().toTimeString().split(' ')[0];

    if (!attendance) {
      attendance = new Attendance({
        employeeId,
        date: today,
        checkIn: {
          time: currentTime,
          location,
          coordinates
        },
        status: 'present'
      });
    } else if (!attendance.checkIn.time) {
      attendance.checkIn = {
        time: currentTime,
        location,
        coordinates
      };
      attendance.status = 'present';
    } else {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    await attendance.save();

    res.json({ message: 'Checked in successfully', attendance });
  } catch (error) {
    console.error('Check in error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/checkout', [
  auth,
  body('location').isIn(['office', 'remote', 'field']).withMessage('Valid location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { location, coordinates } = req.body;
    const employeeId = req.user.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      employeeId,
      date: today
    });

    if (!attendance || !attendance.checkIn.time) {
      return res.status(400).json({ message: 'Must check in first' });
    }

    if (attendance.checkOut.time) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    const currentTime = new Date().toTimeString().split(' ')[0];
    attendance.checkOut = {
      time: currentTime,
      location,
      coordinates
    };

    // Calculate total hours
    const checkInTime = new Date(`${today.toDateString()} ${attendance.checkIn.time}`);
    const checkOutTime = new Date(`${today.toDateString()} ${currentTime}`);
    const totalHours = (checkOutTime - checkInTime) / (1000 * 60 * 60);
    attendance.totalHours = Math.round(totalHours * 100) / 100;

    await attendance.save();

    res.json({ message: 'Checked out successfully', attendance });
  } catch (error) {
    console.error('Check out error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance for a specific date range
router.get('/', auth, async (req, res) => {
  try {
    const { startDate, endDate, employeeId } = req.query;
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

    if (startDate) {
      query.date = { $gte: new Date(startDate) };
    }
    if (endDate) {
      query.date = { ...query.date, $lte: new Date(endDate) };
    }

    const attendance = await Attendance.find(query)
      .populate('employeeId', 'firstName lastName employeeId department')
      .populate('approvedBy', 'firstName lastName')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get today's attendance status
router.get('/today', auth, async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user.userId;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let query = { date: today };

    if (userRole === 'employee') {
      query.employeeId = userId;
    } else if (userRole === 'manager') {
      const employees = await User.find({ managerId: userId }).select('_id');
      query.employeeId = { $in: employees.map(emp => emp._id) };
    }

    const attendance = await Attendance.find(query)
      .populate('employeeId', 'firstName lastName employeeId department position')
      .sort({ 'checkIn.time': 1 });

    res.json(attendance);
  } catch (error) {
    console.error('Get today attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve attendance (HR/Manager)
router.post('/:id/approve', [
  auth,
  body('notes').optional()
], async (req, res) => {
  try {
    const { notes } = req.body;
    const attendanceId = req.params.id;
    const approverId = req.user.userId;

    if (!['hr', 'manager', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const attendance = await Attendance.findById(attendanceId);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    attendance.isApproved = true;
    attendance.approvedBy = approverId;
    attendance.approvedAt = new Date();
    if (notes) attendance.notes = notes;

    await attendance.save();

    res.json({ message: 'Attendance approved successfully' });
  } catch (error) {
    console.error('Approve attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

