const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  checkIn: {
    time: {
      type: String,
      default: ''
    },
    location: {
      type: String,
      enum: ['office', 'remote', 'field'],
      default: 'office'
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  checkOut: {
    time: {
      type: String,
      default: ''
    },
    location: {
      type: String,
      enum: ['office', 'remote', 'field'],
      default: 'office'
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  totalHours: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'half-day', 'remote'],
    default: 'present'
  },
  notes: {
    type: String,
    default: ''
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for efficient queries
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);

