const express = require('express');
const { body, validationResult } = require('express-validator');
const Department = require('../models/Department');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all departments
router.get('/', auth, async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('headId', 'firstName lastName employeeId')
      .sort({ name: 1 });

    res.json(departments);
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create department (Admin/HR only)
router.post('/', [
  auth,
  body('name').notEmpty().withMessage('Department name is required'),
  body('color').notEmpty().withMessage('Color is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, color, description, headId } = req.body;

    const department = new Department({
      name,
      color,
      description,
      headId
    });

    await department.save();

    res.status(201).json(department);
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update department
router.put('/:id', [
  auth,
  body('name').optional().notEmpty(),
  body('color').optional().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const departmentId = req.params.id;
    const updates = req.body;

    const department = await Department.findByIdAndUpdate(
      departmentId,
      updates,
      { new: true }
    ).populate('headId', 'firstName lastName employeeId');

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    res.json(department);
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete department
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!['hr', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const departmentId = req.params.id;

    const department = await Department.findByIdAndUpdate(
      departmentId,
      { isActive: false },
      { new: true }
    );

    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    res.json({ message: 'Department deactivated successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

