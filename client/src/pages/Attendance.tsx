import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  CheckCircle as CheckInIcon,
  ExitToApp as CheckOutIcon
} from '@mui/icons-material';
import axios from 'axios';

interface AttendanceRecord {
  _id: string;
  date: string;
  checkIn: {
    time: string;
    location: string;
  };
  checkOut: {
    time: string;
    location: string;
  };
  totalHours: number;
  status: string;
  isApproved: boolean;
  employeeId: {
    firstName: string;
    lastName: string;
    employeeId: string;
    department: string;
  };
}

const Attendance: React.FC = () => {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [checkInDialog, setCheckInDialog] = useState(false);
  const [checkOutDialog, setCheckOutDialog] = useState(false);
  const [location, setLocation] = useState('office');

  useEffect(() => {
    fetchAttendance();
    fetchTodayAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const response = await axios.get('/api/attendance');
      setAttendance(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      setMessage({ type: 'error', text: 'Failed to fetch attendance records' });
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const response = await axios.get('/api/attendance/today');
      if (response.data.length > 0) {
        setTodayAttendance(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching today attendance:', error);
    }
  };

  const handleCheckIn = async () => {
    try {
      setLoading(true);
      await axios.post('/api/attendance/checkin', { location });
      setMessage({ type: 'success', text: 'Checked in successfully!' });
      setCheckInDialog(false);
      fetchTodayAttendance();
      fetchAttendance();
    } catch (error: any) {
      console.error('Check in error:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to check in' });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setLoading(true);
      await axios.post('/api/attendance/checkout', { location });
      setMessage({ type: 'success', text: 'Checked out successfully!' });
      setCheckOutDialog(false);
      fetchTodayAttendance();
      fetchAttendance();
    } catch (error: any) {
      console.error('Check out error:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to check out' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'success';
      case 'late': return 'warning';
      case 'absent': return 'error';
      case 'remote': return 'info';
      default: return 'default';
    }
  };

  const getLocationIcon = (location: string) => {
    switch (location) {
      case 'office': return '🏢';
      case 'remote': return '🏠';
      case 'field': return '🌍';
      default: return '📍';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Attendance Management
      </Typography>

      {message && (
        <Alert 
          severity={message.type} 
          sx={{ mb: 2 }}
          onClose={() => setMessage(null)}
        >
          {message.text}
        </Alert>
      )}

      {/* Today's Status */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Today's Status
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6}>
              {todayAttendance ? (
                <Box>
                  <Typography variant="body1">
                    <strong>Check In:</strong> {todayAttendance.checkIn?.time || 'Not checked in'}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Location:</strong> {getLocationIcon(todayAttendance.checkIn?.location)} {todayAttendance.checkIn?.location || 'N/A'}
                  </Typography>
                  {todayAttendance.checkOut?.time && (
                    <>
                      <Typography variant="body1">
                        <strong>Check Out:</strong> {todayAttendance.checkOut.time}
                      </Typography>
                      <Typography variant="body1">
                        <strong>Total Hours:</strong> {todayAttendance.totalHours} hours
                      </Typography>
                    </>
                  )}
                </Box>
              ) : (
                <Typography variant="body1" color="text.secondary">
                  No attendance record for today
                </Typography>
              )}
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box display="flex" gap={1} flexWrap="wrap">
                {!todayAttendance?.checkIn?.time && (
                  <Button
                    variant="contained"
                    startIcon={<CheckInIcon />}
                    onClick={() => setCheckInDialog(true)}
                    color="success"
                  >
                    Check In
                  </Button>
                )}
                {todayAttendance?.checkIn?.time && !todayAttendance?.checkOut?.time && (
                  <Button
                    variant="contained"
                    startIcon={<CheckOutIcon />}
                    onClick={() => setCheckOutDialog(true)}
                    color="error"
                  >
                    Check Out
                  </Button>
                )}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Attendance History */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Attendance History
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Check In</TableCell>
                  <TableCell>Check Out</TableCell>
                  <TableCell>Total Hours</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Approved</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attendance.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell>
                      {new Date(record.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {record.checkIn?.time || 'Not checked in'}
                    </TableCell>
                    <TableCell>
                      {record.checkOut?.time || 'Not checked out'}
                    </TableCell>
                    <TableCell>
                      {record.totalHours || 0} hours
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={record.status}
                        color={getStatusColor(record.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <span>{getLocationIcon(record.checkIn?.location || 'office')}</span>
                        <span>{record.checkIn?.location || 'office'}</span>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={record.isApproved ? 'Approved' : 'Pending'}
                        color={record.isApproved ? 'success' : 'warning'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Check In Dialog */}
      <Dialog open={checkInDialog} onClose={() => setCheckInDialog(false)}>
        <DialogTitle>Check In</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Location</InputLabel>
            <Select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              label="Location"
            >
              <MenuItem value="office">🏢 Office</MenuItem>
              <MenuItem value="remote">🏠 Remote</MenuItem>
              <MenuItem value="field">🌍 Field</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckInDialog(false)}>Cancel</Button>
          <Button onClick={handleCheckIn} variant="contained" disabled={loading}>
            Check In
          </Button>
        </DialogActions>
      </Dialog>

      {/* Check Out Dialog */}
      <Dialog open={checkOutDialog} onClose={() => setCheckOutDialog(false)}>
        <DialogTitle>Check Out</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Location</InputLabel>
            <Select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              label="Location"
            >
              <MenuItem value="office">🏢 Office</MenuItem>
              <MenuItem value="remote">🏠 Remote</MenuItem>
              <MenuItem value="field">🌍 Field</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCheckOutDialog(false)}>Cancel</Button>
          <Button onClick={handleCheckOut} variant="contained" disabled={loading}>
            Check Out
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Attendance;
