const express = require('express');
const { body, validationResult } = require('express-validator');
const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const auth = require('../middleware/auth');

const router = express.Router();

// Create leave request
router.post('/', [
  auth,
  body('leaveType').isIn(['annual', 'sick', 'personal', 'maternity', 'paternity', 'emergency']).withMessage('Valid leave type is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('reason').notEmpty().withMessage('Reason is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { leaveType, startDate, endDate, reason, emergencyContact } = req.body;
    const employeeId = req.user.userId;

    // Calculate total days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Check leave balance
    const employee = await User.findById(employeeId);
    if (employee.leaveBalance[leaveType] < totalDays) {
      return res.status(400).json({ 
        message: `Insufficient ${leaveType} leave balance. Available: ${employee.leaveBalance[leaveType]} days` 
      });
    }

    const leaveRequest = new LeaveRequest({
      employeeId,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason,
      emergencyContact
    });

    await leaveRequest.save();

    // Get employee info for notifications
    const employeeInfo = await User.findById(employeeId).populate('managerId divisionHeadId');

    // Create notification for manager
    if (employeeInfo.managerId) {
      const managerNotification = new Notification({
        recipientId: employeeInfo.managerId._id,
        senderId: employeeId,
        type: 'leave_request',
        title: 'New Leave Request',
        message: `${employeeInfo.firstName} ${employeeInfo.lastName} has requested ${totalDays} days of ${leaveType} leave`,
        relatedEntity: {
          type: 'leave_request',
          id: leaveRequest._id
        },
        priority: 'high'
      });
      await managerNotification.save();
    }

    // Create notification for division head (if different from manager)
    if (employeeInfo.divisionHeadId && employeeInfo.divisionHeadId._id.toString() !== employeeInfo.managerId?._id.toString()) {
      const divisionHeadNotification = new Notification({
        recipientId: employeeInfo.divisionHeadId._id,
        senderId: employeeId,
        type: 'leave_request',
        title: 'New Leave Request',
        message: `${employeeInfo.firstName} ${employeeInfo.lastName} has requested ${totalDays} days of ${leaveType} leave`,
        relatedEntity: {
          type: 'leave_request',
          id: leaveRequest._id
        },
        priority: 'high'
      });
      await divisionHeadNotification.save();
    }

    res.status(201).json(leaveRequest);
  } catch (error) {
    console.error('Create leave request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get leave requests
router.get('/', auth, async (req, res) => {
  try {
    const { status, leaveType, startDate, endDate } = req.query;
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
    } else if (userRole === 'hr') {
      // HR can see all leave requests
    }

    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;
    if (startDate) query.startDate = { $gte: new Date(startDate) };
    if (endDate) query.endDate = { $lte: new Date(endDate) }

    const leaveRequests = await LeaveRequest.find(query)
      .populate('employeeId', 'firstName lastName employeeId department position')
      .populate('managerApproval.approvedBy', 'firstName lastName')
      .populate('hrApproval.approvedBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json(leaveRequests);
  } catch (error) {
    console.error('Get leave requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single leave request
router.get('/:id', auth, async (req, res) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id)
      .populate('employeeId', 'firstName lastName employeeId department position email')
      .populate('managerApproval.approvedBy', 'firstName lastName')
      .populate('hrApproval.approvedBy', 'firstName lastName');

    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Check if user has permission to view this request
    const userRole = req.user.role;
    const userId = req.user.userId;

    if (userRole === 'employee' && leaveRequest.employeeId._id.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(leaveRequest);
  } catch (error) {
    console.error('Get leave request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/reject leave request (Manager)
router.post('/:id/manager-approval', [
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
    const leaveRequestId = req.params.id;
    const approverId = req.user.userId;

    const leaveRequest = await LeaveRequest.findById(leaveRequestId);
    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Prevent self-approval
    if (leaveRequest.employeeId.toString() === approverId) {
      return res.status(403).json({ message: 'You cannot approve your own leave request' });
    }

    // Check if user is the manager of the employee
    const employee = await User.findById(leaveRequest.employeeId);
    if (employee.managerId.toString() !== approverId) {
      return res.status(403).json({ message: 'Access denied. You are not the manager of this employee' });
    }

    leaveRequest.managerApproval = {
      status,
      approvedBy: approverId,
      approvedAt: new Date(),
      comments: comments || ''
    };

    // If manager rejects, update overall status
    if (status === 'rejected') {
      leaveRequest.status = 'rejected';
    }

    await leaveRequest.save();

    // Create notification for employee
    const notification = new Notification({
      recipientId: leaveRequest.employeeId,
      senderId: approverId,
      type: status === 'approved' ? 'leave_approval' : 'leave_rejection',
      title: `Leave Request ${status === 'approved' ? 'Approved by Manager' : 'Rejected by Manager'}`,
      message: `Your leave request has been ${status} by your manager${comments ? `: ${comments}` : ''}`,
      relatedEntity: {
        type: 'leave_request',
        id: leaveRequest._id
      }
    });
    await notification.save();

    res.json({ message: `Leave request ${status} by manager` });
  } catch (error) {
    console.error('Manager approval error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/reject leave request (HR)
router.post('/:id/hr-approval', [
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
    const leaveRequestId = req.params.id;
    const approverId = req.user.userId;

    // Check if user is HR
    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const leaveRequest = await LeaveRequest.findById(leaveRequestId);
    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Prevent self-approval
    if (leaveRequest.employeeId.toString() === approverId) {
      return res.status(403).json({ message: 'You cannot approve your own leave request' });
    }

    leaveRequest.hrApproval = {
      status,
      approvedBy: approverId,
      approvedAt: new Date(),
      comments: comments || ''
    };

    // Update overall status
    leaveRequest.status = status;

    // If approved, update employee's leave balance
    if (status === 'approved') {
      const employee = await User.findById(leaveRequest.employeeId);
      employee.leaveBalance[leaveRequest.leaveType] -= leaveRequest.totalDays;
      await employee.save();
    }

    await leaveRequest.save();

    // Create notification for employee
    const notification = new Notification({
      recipientId: leaveRequest.employeeId,
      senderId: approverId,
      type: status === 'approved' ? 'leave_approval' : 'leave_rejection',
      title: `Leave Request ${status === 'approved' ? 'Approved by HR' : 'Rejected by HR'}`,
      message: `Your leave request has been ${status} by HR${comments ? `: ${comments}` : ''}`,
      relatedEntity: {
        type: 'leave_request',
        id: leaveRequest._id
      }
    });
    await notification.save();

    res.json({ message: `Leave request ${status} by HR` });
  } catch (error) {
    console.error('HR approval error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel leave request
router.post('/:id/cancel', auth, async (req, res) => {
  try {
    const leaveRequestId = req.params.id;
    const userId = req.user.userId;

    const leaveRequest = await LeaveRequest.findById(leaveRequestId);
    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Check if user is the employee who made the request
    if (leaveRequest.employeeId.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot cancel approved or rejected request' });
    }

    leaveRequest.status = 'cancelled';
    await leaveRequest.save();

    res.json({ message: 'Leave request cancelled successfully' });
  } catch (error) {
    console.error('Cancel leave request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
