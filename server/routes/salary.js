const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const Timesheet = require('../models/Timesheet');
const auth = require('../middleware/auth');

const router = express.Router();

// Calculate salary for an employee
router.post('/calculate', [
  auth,
  body('employeeId').notEmpty().withMessage('Employee ID is required'),
  body('month').isInt({ min: 1, max: 12 }).withMessage('Valid month is required'),
  body('year').isInt({ min: 2020, max: 2030 }).withMessage('Valid year is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { employeeId, month, year } = req.body;

    // Get employee details
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Calculate basic salary
    const basicSalary = employee.salary?.amount || 0;

    // Get attendance data for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const attendance = await Attendance.find({
      employeeId,
      date: { $gte: startDate, $lte: endDate }
    });

    // Calculate overtime hours
    const totalHours = attendance.reduce((sum, record) => sum + (record.totalHours || 0), 0);
    const standardHours = attendance.length * 8; // Assuming 8 hours per day
    const overtimeHours = Math.max(0, totalHours - standardHours);
    const overtimeRate = basicSalary / (standardHours * 4); // Hourly rate
    const overtimePay = overtimeHours * overtimeRate * 1.5; // 1.5x for overtime

    // Calculate leave deductions
    const leaveRequests = await LeaveRequest.find({
      employeeId,
      startDate: { $gte: startDate, $lte: endDate },
      status: 'approved'
    });

    const unpaidLeaveDays = leaveRequests.reduce((sum, leave) => {
      if (leave.leaveType === 'unpaid') {
        return sum + leave.totalDays;
      }
      return sum;
    }, 0);

    const dailyRate = basicSalary / 30; // Assuming 30 days per month
    const leaveDeduction = unpaidLeaveDays * dailyRate;

    // Calculate attendance bonus (5% for perfect attendance)
    const workingDays = attendance.length;
    const expectedDays = new Date(year, month, 0).getDate(); // Days in the month
    const attendanceRate = workingDays / expectedDays;
    const attendanceBonus = attendanceRate >= 0.95 ? basicSalary * 0.05 : 0;

    // Calculate deductions (tax, insurance, etc.)
    const taxRate = 0.15; // 15% tax
    const insuranceRate = 0.05; // 5% insurance
    const grossSalary = basicSalary + overtimePay + attendanceBonus - leaveDeduction;
    const taxDeduction = grossSalary * taxRate;
    const insuranceDeduction = grossSalary * insuranceRate;
    const totalDeductions = taxDeduction + insuranceDeduction + leaveDeduction;

    const netSalary = grossSalary - totalDeductions;

    const calculation = {
      employeeId,
      basicSalary,
      overtimeHours,
      overtimePay,
      leaveDeduction,
      attendanceBonus,
      taxDeduction,
      insuranceDeduction,
      totalDeductions,
      netSalary,
      grossSalary,
      month,
      year,
      calculatedAt: new Date()
    };

    // In a real application, you would save this to a SalaryCalculation model
    // For now, we'll just return the calculation

    res.json(calculation);
  } catch (error) {
    console.error('Calculate salary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get salary calculations for a period
router.get('/calculations', auth, async (req, res) => {
  try {
    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { month, year } = req.query;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    // Get all employees
    const employees = await User.find({ role: 'employee' });

    const calculations = [];

    for (const employee of employees) {
      // Calculate salary for each employee
      const basicSalary = employee.salary?.amount || 0;

      const attendance = await Attendance.find({
        employeeId: employee._id,
        date: { $gte: startDate, $lte: endDate }
      });

      const totalHours = attendance.reduce((sum, record) => sum + (record.totalHours || 0), 0);
      const standardHours = attendance.length * 8;
      const overtimeHours = Math.max(0, totalHours - standardHours);
      const overtimeRate = basicSalary / (standardHours * 4);
      const overtimePay = overtimeHours * overtimeRate * 1.5;

      const leaveRequests = await LeaveRequest.find({
        employeeId: employee._id,
        startDate: { $gte: startDate, $lte: endDate },
        status: 'approved'
      });

      const unpaidLeaveDays = leaveRequests.reduce((sum, leave) => {
        if (leave.leaveType === 'unpaid') {
          return sum + leave.totalDays;
        }
        return sum;
      }, 0);

      const dailyRate = basicSalary / 30;
      const leaveDeduction = unpaidLeaveDays * dailyRate;

      const workingDays = attendance.length;
      const expectedDays = new Date(year, month, 0).getDate();
      const attendanceRate = workingDays / expectedDays;
      const attendanceBonus = attendanceRate >= 0.95 ? basicSalary * 0.05 : 0;

      const grossSalary = basicSalary + overtimePay + attendanceBonus - leaveDeduction;
      const taxDeduction = grossSalary * 0.15;
      const insuranceDeduction = grossSalary * 0.05;
      const totalDeductions = taxDeduction + insuranceDeduction + leaveDeduction;
      const netSalary = grossSalary - totalDeductions;

      calculations.push({
        employeeId: employee._id,
        basicSalary,
        overtimeHours,
        overtimePay,
        leaveDeduction,
        attendanceBonus,
        totalDeductions,
        netSalary,
        grossSalary,
        month: parseInt(month),
        year: parseInt(year)
      });
    }

    res.json(calculations);
  } catch (error) {
    console.error('Get salary calculations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Generate payslip
router.post('/generate-payslip', auth, async (req, res) => {
  try {
    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { calculationId, month, year } = req.body;

    // In a real application, you would generate a PDF payslip here
    // For now, we'll return a simple text response
    const payslipData = {
      employeeId: calculationId,
      month,
      year,
      generatedAt: new Date()
    };

    res.json({ message: 'Payslip generated successfully', data: payslipData });
  } catch (error) {
    console.error('Generate payslip error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Export salary report
router.post('/export-report', auth, async (req, res) => {
  try {
    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { month, year } = req.body;

    // In a real application, you would generate an Excel/CSV report here
    // For now, we'll return a simple JSON response
    const reportData = {
      month,
      year,
      generatedAt: new Date(),
      totalEmployees: 0,
      totalSalary: 0
    };

    res.json({ message: 'Salary report exported successfully', data: reportData });
  } catch (error) {
    console.error('Export salary report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

