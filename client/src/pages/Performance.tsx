import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Grid,
  Rating,
  IconButton
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  ThumbUp as ComplimentIcon,
  Warning as ComplaintIcon,
  Feedback as FeedbackIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

interface PerformanceRecord {
  _id: string;
  employeeId: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
    department: string;
  };
  reviewerId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  type: 'complaint' | 'compliment' | 'feedback' | 'warning';
  title: string;
  description: string;
  rating?: number;
  status: 'active' | 'resolved' | 'dismissed';
  response?: {
    message: string;
    respondedBy: {
      _id: string;
      firstName: string;
      lastName: string;
    };
    respondedAt: string;
  };
  createdAt: string;
}

const Performance: React.FC = () => {
  const { user } = useAuth();
  const [performanceRecords, setPerformanceRecords] = useState<PerformanceRecord[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [responseDialogOpen, setResponseDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PerformanceRecord | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    employeeId: '',
    type: 'feedback',
    title: '',
    description: '',
    rating: 3
  });

  const [responseData, setResponseData] = useState({
    message: ''
  });

  useEffect(() => {
    fetchPerformanceRecords();
    fetchEmployees();
  }, []);

  const fetchPerformanceRecords = async () => {
    try {
      const response = await axios.get('/api/performance');
      setPerformanceRecords(response.data.performance || []);
    } catch (error) {
      console.error('Error fetching performance records:', error);
      setMessage({ type: 'error', text: 'Failed to fetch performance records' });
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/users');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await axios.post('/api/performance', formData);
      setMessage({ type: 'success', text: 'Performance record created successfully' });
      setDialogOpen(false);
      setFormData({
        employeeId: '',
        type: 'feedback',
        title: '',
        description: '',
        rating: 3
      });
      fetchPerformanceRecords();
    } catch (error: any) {
      console.error('Error creating performance record:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to create performance record' });
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async () => {
    if (!selectedRecord) return;

    try {
      setLoading(true);
      await axios.post(`/api/performance/${selectedRecord._id}/respond`, {
        message: responseData.message
      });
      setMessage({ type: 'success', text: 'Response submitted successfully' });
      setResponseDialogOpen(false);
      setResponseData({ message: '' });
      fetchPerformanceRecords();
    } catch (error: any) {
      console.error('Error submitting response:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to submit response' });
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'compliment': return <ComplimentIcon color="success" />;
      case 'complaint': return <ComplaintIcon color="error" />;
      case 'warning': return <ComplaintIcon color="warning" />;
      default: return <FeedbackIcon color="info" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'compliment': return 'success';
      case 'complaint': return 'error';
      case 'warning': return 'warning';
      default: return 'info';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'warning';
      case 'resolved': return 'success';
      case 'dismissed': return 'default';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Performance Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
        >
          Add Performance Record
        </Button>
      </Box>

      {message && (
        <Alert 
          severity={message.type} 
          sx={{ mb: 2 }}
          onClose={() => setMessage(null)}
        >
          {message.text}
        </Alert>
      )}

      {/* Performance Records Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Performance Records
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Employee</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Rating</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Reviewer</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {performanceRecords.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2">
                          {record.employeeId.firstName} {record.employeeId.lastName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {record.employeeId.department}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        {getTypeIcon(record.type)}
                        <Chip
                          label={record.type}
                          color={getTypeColor(record.type)}
                          size="small"
                        />
                      </Box>
                    </TableCell>
                    <TableCell>{record.title}</TableCell>
                    <TableCell>
                      {record.rating && (
                        <Rating value={record.rating} readOnly size="small" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={record.status}
                        color={getStatusColor(record.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {record.reviewerId.firstName} {record.reviewerId.lastName}
                    </TableCell>
                    <TableCell>
                      {new Date(record.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedRecord(record);
                            setViewDialogOpen(true);
                          }}
                        >
                          <ViewIcon />
                        </IconButton>
                        {record.employeeId._id === user?.id && !record.response && (
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedRecord(record);
                              setResponseDialogOpen(true);
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Add Performance Record Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add Performance Record</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Employee</InputLabel>
                <Select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  label="Employee"
                >
                  {employees.map((emp) => (
                    <MenuItem key={emp._id} value={emp._id}>
                      {emp.firstName} {emp.lastName} ({emp.department})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  label="Type"
                >
                  <MenuItem value="feedback">Feedback</MenuItem>
                  <MenuItem value="compliment">Compliment</MenuItem>
                  <MenuItem value="complaint">Complaint</MenuItem>
                  <MenuItem value="warning">Warning</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={2}>
                <Typography>Rating:</Typography>
                <Rating
                  value={formData.rating}
                  onChange={(e, newValue) => setFormData({ ...formData, rating: newValue || 3 })}
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={loading}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Performance Record Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Performance Record Details</DialogTitle>
        <DialogContent>
          {selectedRecord && (
            <Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Employee
                  </Typography>
                  <Typography variant="body1">
                    {selectedRecord.employeeId.firstName} {selectedRecord.employeeId.lastName}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Type
                  </Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    {getTypeIcon(selectedRecord.type)}
                    <Chip
                      label={selectedRecord.type}
                      color={getTypeColor(selectedRecord.type)}
                      size="small"
                    />
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Title
                  </Typography>
                  <Typography variant="body1">{selectedRecord.title}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body1">{selectedRecord.description}</Typography>
                </Grid>
                {selectedRecord.rating && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Rating
                    </Typography>
                    <Rating value={selectedRecord.rating} readOnly />
                  </Grid>
                )}
                {selectedRecord.response && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Response
                    </Typography>
                    <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                      <Typography variant="body2">{selectedRecord.response.message}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        By {selectedRecord.response.respondedBy.firstName} {selectedRecord.response.respondedBy.lastName} on{' '}
                        {new Date(selectedRecord.response.respondedAt).toLocaleDateString()}
                      </Typography>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Response Dialog */}
      <Dialog open={responseDialogOpen} onClose={() => setResponseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Respond to Performance Record</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Your Response"
            multiline
            rows={4}
            value={responseData.message}
            onChange={(e) => setResponseData({ ...responseData, message: e.target.value })}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResponseDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleResponse} variant="contained" disabled={loading}>
            Submit Response
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Performance;

