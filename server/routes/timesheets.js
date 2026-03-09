const express = require('express');
const { body, validationResult } = require('express-validator');
const Timesheet = require('../models/Timesheet');
const User = require('../models/User');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');

const router = express.Router();

// Get timesheet for a specific month
router.get('/:year/:month', auth, async (req, res) => {
  try {
    const { year, month } = req.params;
    const employeeId = req.user.userId;

    let timesheet = await Timesheet.findOne({ 
      employeeId, 
      year: parseInt(year), 
      month: parseInt(month) 
    });

    if (!timesheet) {
      // Create new timesheet if doesn't exist
      timesheet = new Timesheet({
        employeeId,
        year: parseInt(year),
        month: parseInt(month),
        entries: []
      });
      await timesheet.save();
    }

    res.json(timesheet);
  } catch (error) {
    console.error('Get timesheet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update timesheet entry
router.post('/entry', [
  auth,
  body('date').isISO8601().withMessage('Valid date is required'),
  body('checkIn').notEmpty().withMessage('Check-in time is required'),
  body('checkOut').notEmpty().withMessage('Check-out time is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { date, checkIn, checkOut, breakStart, breakEnd, notes } = req.body;
    const employeeId = req.user.userId;
    const entryDate = new Date(date);
    const month = entryDate.getMonth() + 1;
    const year = entryDate.getFullYear();

    let timesheet = await Timesheet.findOne({ 
      employeeId, 
      year, 
      month 
    });

    if (!timesheet) {
      timesheet = new Timesheet({
        employeeId,
        year,
        month,
        entries: []
      });
    }

    // Calculate total hours
    const checkInTime = new Date(`${date}T${checkIn}`);
    const checkOutTime = new Date(`${date}T${checkOut}`);
    const breakStartTime = breakStart ? new Date(`${date}T${breakStart}`) : null;
    const breakEndTime = breakEnd ? new Date(`${date}T${breakEnd}`) : null;

    let totalHours = (checkOutTime - checkInTime) / (1000 * 60 * 60);
    if (breakStartTime && breakEndTime) {
      const breakDuration = (breakEndTime - breakStartTime) / (1000 * 60 * 60);
      totalHours -= breakDuration;
    }

    const overtime = Math.max(0, totalHours - 8);

    // Update or create entry
    const entryIndex = timesheet.entries.findIndex(entry => 
      new Date(entry.date).toDateString() === entryDate.toDateString()
    );

    const entryData = {
      date: entryDate,
      checkIn,
      checkOut,
      breakStart: breakStart || '',
      breakEnd: breakEnd || '',
      totalHours: Math.round(totalHours * 100) / 100,
      overtime: Math.round(overtime * 100) / 100,
      notes: notes || ''
    };

    if (entryIndex >= 0) {
      timesheet.entries[entryIndex] = entryData;
    } else {
      timesheet.entries.push(entryData);
    }

    // Recalculate totals
    timesheet.totalHours = timesheet.entries.reduce((sum, entry) => sum + entry.totalHours, 0);
    timesheet.totalOvertime = timesheet.entries.reduce((sum, entry) => sum + entry.overtime, 0);
    timesheet.totalWorkingDays = timesheet.entries.filter(entry => entry.totalHours > 0).length;

    await timesheet.save();

    res.json(timesheet);
  } catch (error) {
    console.error('Update timesheet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit timesheet for approval
router.post('/submit/:year/:month', auth, async (req, res) => {
  try {
    const { year, month } = req.params;
    const employeeId = req.user.userId;

    const timesheet = await Timesheet.findOne({ 
      employeeId, 
      year: parseInt(year), 
      month: parseInt(month) 
    });

    if (!timesheet) {
      return res.status(404).json({ message: 'Timesheet not found' });
    }

    if (timesheet.status !== 'draft') {
      return res.status(400).json({ message: 'Timesheet already submitted' });
    }

    timesheet.status = 'submitted';
    timesheet.submittedAt = new Date();
    await timesheet.save();

    // Get employee info
    const employee = await User.findById(employeeId);
    
    // Create notification for manager
    if (employee.managerId) {
      const notification = new Notification({
        recipientId: employee.managerId,
        senderId: employeeId,
        type: 'timesheet_submission',
        title: 'Timesheet Submission',
        message: `${employee.firstName} ${employee.lastName} has submitted their timesheet for ${month}/${year}`,
        relatedEntity: {
          type: 'timesheet',
          id: timesheet._id
        }
      });
      await notification.save();
    }

    res.json({ message: 'Timesheet submitted successfully' });
  } catch (error) {
    console.error('Submit timesheet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all timesheets (for managers/HR)
router.get('/', auth, async (req, res) => {
  try {
    const { status, department, year, month } = req.query;
    const userRole = req.user.role;

    let query = {};

    // Filter based on user role
    if (userRole === 'employee') {
      query.employeeId = req.user.userId;
    } else if (userRole === 'manager') {
      // Get employees under this manager
      const employees = await User.find({ managerId: req.user.userId }).select('_id');
      query.employeeId = { $in: employees.map(emp => emp._id) };
    }

    if (status) query.status = status;
    if (year) query.year = parseInt(year);
    if (month) query.month = parseInt(month);

    const timesheets = await Timesheet.find(query)
      .populate('employeeId', 'firstName lastName employeeId department position')
      .sort({ createdAt: -1 });

    res.json(timesheets);
  } catch (error) {
    console.error('Get timesheets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/reject timesheet
router.post('/:id/approve', [
  auth,
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('comments').optional()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, comments } = req.body;
    const timesheetId = req.params.id;
    const approverId = req.user.userId;
    const userRole = req.user.role;

    const timesheet = await Timesheet.findById(timesheetId);
    if (!timesheet) {
      return res.status(404).json({ message: 'Timesheet not found' });
    }

    if (userRole === 'manager') {
      timesheet.status = status;
      timesheet.approvedAt = new Date();
      timesheet.approvedBy = approverId;
    } else if (userRole === 'hr') {
      timesheet.status = status;
      timesheet.hrApprovedAt = new Date();
      timesheet.hrApprovedBy = approverId;
    }

    await timesheet.save();

    // Create notification for employee
    const notification = new Notification({
      recipientId: timesheet.employeeId,
      senderId: approverId,
      type: status === 'approved' ? 'timesheet_approval' : 'timesheet_rejection',
      title: `Timesheet ${status === 'approved' ? 'Approved' : 'Rejected'}`,
      message: `Your timesheet has been ${status}${comments ? `: ${comments}` : ''}`,
      relatedEntity: {
        type: 'timesheet',
        id: timesheet._id
      }
    });
    await notification.save();

    res.json({ message: `Timesheet ${status} successfully` });
  } catch (error) {
    console.error('Approve timesheet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

