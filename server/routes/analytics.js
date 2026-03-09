const express = require('express');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const Department = require('../models/Department');
const auth = require('../middleware/auth');

const router = express.Router();

// Get analytics data
router.get('/', auth, async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user.userId;

    // Get all users based on role
    let usersQuery = {};
    if (userRole === 'manager') {
      const employees = await User.find({ managerId: userId }).select('_id');
      usersQuery = { _id: { $in: employees.map(emp => emp._id) } };
    } else if (userRole === 'employee') {
      usersQuery = { _id: userId };
    }

    const users = await User.find(usersQuery);
    const userIds = users.map(user => user._id);

    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Attendance data
    const todayAttendance = await Attendance.find({
      employeeId: { $in: userIds },
      date: today
    });

    const presentToday = todayAttendance.filter(a => a.status === 'present').length;
    const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
    const lateToday = todayAttendance.filter(a => a.status === 'late').length;
    const remoteToday = todayAttendance.filter(a => a.status === 'remote').length;

    // Leave requests data
    const leaveRequests = await LeaveRequest.find({
      employeeId: { $in: userIds }
    });

    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const thisMonthLeaves = leaveRequests.filter(lr => 
      new Date(lr.createdAt) >= thisMonth
    ).length;

    // Department data
    const departments = await Department.find({ isActive: true });
    const departmentData = await Promise.all(departments.map(async (dept) => {
      const deptUsers = await User.find({ department: dept.name });
      const deptUserIds = deptUsers.map(u => u._id);
      
      const deptAttendance = await Attendance.find({
        employeeId: { $in: deptUserIds },
        date: { $gte: thisMonth }
      });

      const totalAttendance = deptAttendance.length;
      const presentAttendance = deptAttendance.filter(a => a.status === 'present').length;
      const attendanceRate = totalAttendance > 0 ? (presentAttendance / totalAttendance) * 100 : 0;

      const deptLeaveRequests = leaveRequests.filter(lr => 
        deptUserIds.includes(lr.employeeId.toString())
      ).length;

      return {
        name: dept.name,
        color: dept.color,
        employeeCount: deptUsers.length,
        attendanceRate,
        leaveRequests: deptLeaveRequests
      };
    }));

    // Monthly attendance data (last 6 months)
    const monthlyAttendance = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date();
      monthStart.setMonth(monthStart.getMonth() - i);
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);

      const monthEnd = new Date(monthStart);
      monthEnd.setMonth(monthEnd.getMonth() + 1);
      monthEnd.setHours(0, 0, 0, 0);

      const monthAttendance = await Attendance.find({
        employeeId: { $in: userIds },
        date: { $gte: monthStart, $lt: monthEnd }
      });

      const present = monthAttendance.filter(a => a.status === 'present').length;
      const absent = monthAttendance.filter(a => a.status === 'absent').length;
      const late = monthAttendance.filter(a => a.status === 'late').length;

      monthlyAttendance.push({
        month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        present,
        absent,
        late
      });
    }

    // Leave types distribution
    const leaveTypes = {};
    leaveRequests.forEach(lr => {
      leaveTypes[lr.leaveType] = (leaveTypes[lr.leaveType] || 0) + 1;
    });

    const totalLeaves = leaveRequests.length;
    const leaveTypesData = Object.entries(leaveTypes).map(([type, count]) => ({
      type,
      count,
      percentage: totalLeaves > 0 ? Math.round((count / totalLeaves) * 100) : 0
    }));

    // Top performers
    const topPerformers = await Promise.all(users.slice(0, 10).map(async (user) => {
      const userAttendance = await Attendance.find({
        employeeId: user._id,
        date: { $gte: thisMonth }
      });

      const totalDays = userAttendance.length;
      const presentDays = userAttendance.filter(a => a.status === 'present').length;
      const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

      return {
        name: `${user.firstName} ${user.lastName}`,
        department: user.department,
        attendanceRate,
        leaveBalance: user.leaveBalance.annual + user.leaveBalance.sick + user.leaveBalance.personal
      };
    }));

    // Sort by attendance rate
    topPerformers.sort((a, b) => b.attendanceRate - a.attendanceRate);

    const analyticsData = {
      attendance: {
        totalEmployees: users.length,
        presentToday,
        absentToday,
        lateToday,
        remoteToday,
        attendanceRate: users.length > 0 ? (presentToday / users.length) * 100 : 0
      },
      leaveRequests: {
        total: leaveRequests.length,
        pending: leaveRequests.filter(lr => lr.status === 'pending').length,
        approved: leaveRequests.filter(lr => lr.status === 'approved').length,
        rejected: leaveRequests.filter(lr => lr.status === 'rejected').length,
        thisMonth: thisMonthLeaves
      },
      departments: departmentData,
      monthlyAttendance,
      leaveTypes: leaveTypesData,
      topPerformers: topPerformers.slice(0, 5)
    };

    res.json(analyticsData);
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

