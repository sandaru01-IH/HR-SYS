import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  DialogContentText
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

interface LeaveRequestData {
  _id: string;
  employeeId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: string;
  managerApproval: {
    status: string;
    approvedBy?: string;
    approvedAt?: string;
    comments?: string;
  };
  hrApproval: {
    status: string;
    approvedBy?: string;
    approvedAt?: string;
    comments?: string;
  };
  createdAt: string;
}

const LeaveRequest: React.FC = () => {
  const { user } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestData[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequestData | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: null as Dayjs | null,
    endDate: null as Dayjs | null,
    reason: '',
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    }
  });

  const [approvalData, setApprovalData] = useState({
    status: '',
    comments: ''
  });

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/leaves');
      setLeaveRequests(response.data);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      setMessage({ type: 'error', text: 'Failed to fetch leave requests' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const submitData = {
        ...formData,
        startDate: formData.startDate?.toISOString(),
        endDate: formData.endDate?.toISOString()
      };
      
      await axios.post('/api/leaves', submitData);
      setMessage({ type: 'success', text: 'Leave request submitted successfully' });
      setDialogOpen(false);
      setFormData({
        leaveType: '',
        startDate: null,
        endDate: null,
        reason: '',
        emergencyContact: { name: '', phone: '', relationship: '' }
      });
      fetchLeaveRequests();
    } catch (error: any) {
      console.error('Error submitting leave request:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to submit leave request' });
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async () => {
    try {
      setLoading(true);
      
      // Check if user is trying to approve their own request
      if (selectedRequest?.employeeId._id === user?.id) {
        setMessage({ type: 'error', text: 'You cannot approve your own leave request' });
        setApprovalDialogOpen(false);
        return;
      }
      
      const endpoint = selectedRequest?.managerApproval.status === 'pending' 
        ? `/api/leaves/${selectedRequest!._id}/manager-approval`
        : `/api/leaves/${selectedRequest!._id}/hr-approval`;
      
      await axios.post(endpoint, approvalData);
      setMessage({ type: 'success', text: 'Leave request updated successfully' });
      setApprovalDialogOpen(false);
      fetchLeaveRequests();
    } catch (error: any) {
      console.error('Error updating leave request:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update leave request' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'approved': return 'success';
      case 'rejected': return 'error';
      case 'cancelled': return 'default';
      default: return 'default';
    }
  };

  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      return formData.endDate.diff(formData.startDate, 'day') + 1;
    }
    return 0;
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        <Typography variant="h4" gutterBottom>
          Leave Request Management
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

        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h6">
            Your Leave Requests
          </Typography>
          <Button
            variant="contained"
            onClick={() => setDialogOpen(true)}
          >
            New Leave Request
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Leave Type</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Total Days</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Manager Approval</TableCell>
                <TableCell>HR Approval</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {leaveRequests.map((request) => (
                <TableRow key={request._id}>
                  <TableCell>{request.leaveType}</TableCell>
                  <TableCell>{dayjs(request.startDate).format('MMM DD, YYYY')}</TableCell>
                  <TableCell>{dayjs(request.endDate).format('MMM DD, YYYY')}</TableCell>
                  <TableCell>{request.totalDays}</TableCell>
                  <TableCell>{request.reason}</TableCell>
                  <TableCell>
                    <Chip
                      label={request.status}
                      color={getStatusColor(request.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={request.managerApproval.status}
                      color={getStatusColor(request.managerApproval.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={request.hrApproval.status}
                      color={getStatusColor(request.hrApproval.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      onClick={() => {
                        setSelectedRequest(request);
                        setApprovalDialogOpen(true);
                      }}
                    >
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* New Leave Request Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>New Leave Request</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Leave Type</InputLabel>
                  <Select
                    value={formData.leaveType}
                    onChange={(e) => setFormData(prev => ({ ...prev, leaveType: e.target.value }))}
                    label="Leave Type"
                  >
                    <MenuItem value="annual">Annual Leave</MenuItem>
                    <MenuItem value="sick">Sick Leave</MenuItem>
                    <MenuItem value="personal">Personal Leave</MenuItem>
                    <MenuItem value="maternity">Maternity Leave</MenuItem>
                    <MenuItem value="paternity">Paternity Leave</MenuItem>
                    <MenuItem value="emergency">Emergency Leave</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Total Days: {calculateDays()}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Start Date"
                  value={formData.startDate}
                  onChange={(date) => setFormData(prev => ({ ...prev, startDate: date }))}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="End Date"
                  value={formData.endDate}
                  onChange={(date) => setFormData(prev => ({ ...prev, endDate: date }))}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason"
                  multiline
                  rows={3}
                  value={formData.reason}
                  onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Emergency Contact
                </Typography>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Name"
                  value={formData.emergencyContact.name}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    emergencyContact: { ...prev.emergencyContact, name: e.target.value }
                  }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={formData.emergencyContact.phone}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    emergencyContact: { ...prev.emergencyContact, phone: e.target.value }
                  }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Relationship"
                  value={formData.emergencyContact.relationship}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    emergencyContact: { ...prev.emergencyContact, relationship: e.target.value }
                  }))}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" disabled={loading}>
              Submit Request
            </Button>
          </DialogActions>
        </Dialog>

        {/* Approval Dialog */}
        <Dialog open={approvalDialogOpen} onClose={() => setApprovalDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Leave Request Details</DialogTitle>
          <DialogContent>
            {selectedRequest && (
              <Box>
                <DialogContentText>
                  <strong>Employee:</strong> {selectedRequest._id}<br />
                  <strong>Leave Type:</strong> {selectedRequest.leaveType}<br />
                  <strong>Start Date:</strong> {dayjs(selectedRequest.startDate).format('MMM DD, YYYY')}<br />
                  <strong>End Date:</strong> {dayjs(selectedRequest.endDate).format('MMM DD, YYYY')}<br />
                  <strong>Total Days:</strong> {selectedRequest.totalDays}<br />
                  <strong>Reason:</strong> {selectedRequest.reason}
                </DialogContentText>
                <FormControl fullWidth sx={{ mt: 2 }}>
                  <InputLabel>Decision</InputLabel>
                  <Select
                    value={approvalData.status}
                    onChange={(e) => setApprovalData(prev => ({ ...prev, status: e.target.value }))}
                    label="Decision"
                  >
                    <MenuItem value="approved">Approve</MenuItem>
                    <MenuItem value="rejected">Reject</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  fullWidth
                  label="Comments"
                  multiline
                  rows={3}
                  sx={{ mt: 2 }}
                  value={approvalData.comments}
                  onChange={(e) => setApprovalData(prev => ({ ...prev, comments: e.target.value }))}
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setApprovalDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleApproval} variant="contained" disabled={loading}>
              Submit Decision
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default LeaveRequest;
