import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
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
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import axios from 'axios';

interface TimesheetEntry {
  date: string;
  checkIn: string;
  checkOut: string;
  breakStart: string;
  breakEnd: string;
  totalHours: number;
  overtime: number;
  status: string;
  notes: string;
}

interface TimesheetData {
  _id: string;
  month: number;
  year: number;
  entries: TimesheetEntry[];
  totalHours: number;
  totalOvertime: number;
  totalWorkingDays: number;
  status: string;
  submittedAt?: string;
  approvedAt?: string;
}

const Timesheet: React.FC = () => {
  const [timesheet, setTimesheet] = useState<TimesheetData | null>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [selectedMonth, setSelectedMonth] = useState<number>(dayjs().month() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(dayjs().year());
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentEntry, setCurrentEntry] = useState<Partial<TimesheetEntry>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchTimesheet();
  }, [selectedMonth, selectedYear]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchTimesheet = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/timesheets/${selectedYear}/${selectedMonth}`);
      setTimesheet(response.data);
    } catch (error) {
      console.error('Error fetching timesheet:', error);
      setMessage({ type: 'error', text: 'Failed to fetch timesheet' });
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (date: Dayjs | null) => {
    setSelectedDate(date);
    if (date) {
      const entry = timesheet?.entries.find(
        e => dayjs(e.date).format('YYYY-MM-DD') === date.format('YYYY-MM-DD')
      );
      if (entry) {
        setCurrentEntry(entry);
      } else {
        setCurrentEntry({
          date: date.format('YYYY-MM-DD'),
          checkIn: '',
          checkOut: '',
          breakStart: '',
          breakEnd: '',
          totalHours: 0,
          overtime: 0,
          notes: ''
        });
      }
    }
  };

  const handleEntryChange = (field: keyof TimesheetEntry, value: string) => {
    setCurrentEntry(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const calculateHours = () => {
    if (!currentEntry.checkIn || !currentEntry.checkOut) return;

    const checkInTime = dayjs(`${currentEntry.date}T${currentEntry.checkIn}`);
    const checkOutTime = dayjs(`${currentEntry.date}T${currentEntry.checkOut}`);
    
    let totalHours = checkOutTime.diff(checkInTime, 'hour', true);
    
    if (currentEntry.breakStart && currentEntry.breakEnd) {
      const breakStartTime = dayjs(`${currentEntry.date}T${currentEntry.breakStart}`);
      const breakEndTime = dayjs(`${currentEntry.date}T${currentEntry.breakEnd}`);
      const breakDuration = breakEndTime.diff(breakStartTime, 'hour', true);
      totalHours -= breakDuration;
    }

    const overtime = Math.max(0, totalHours - 8);
    
    setCurrentEntry(prev => ({
      ...prev,
      totalHours: Math.round(totalHours * 100) / 100,
      overtime: Math.round(overtime * 100) / 100
    }));
  };

  const saveEntry = async () => {
    try {
      setLoading(true);
      await axios.post('/api/timesheets/entry', currentEntry);
      setMessage({ type: 'success', text: 'Entry saved successfully' });
      setDialogOpen(false);
      fetchTimesheet();
    } catch (error) {
      console.error('Error saving entry:', error);
      setMessage({ type: 'error', text: 'Failed to save entry' });
    } finally {
      setLoading(false);
    }
  };

  const submitTimesheet = async () => {
    try {
      setLoading(true);
      await axios.post(`/api/timesheets/submit/${selectedYear}/${selectedMonth}`);
      setMessage({ type: 'success', text: 'Timesheet submitted successfully' });
      fetchTimesheet();
    } catch (error) {
      console.error('Error submitting timesheet:', error);
      setMessage({ type: 'error', text: 'Failed to submit timesheet' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'warning';
      case 'approved': return 'success';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        <Typography variant="h4" gutterBottom>
          Timesheet Management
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

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={3}>
                <FormControl fullWidth>
                  <InputLabel>Month</InputLabel>
                  <Select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    label="Month"
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <MenuItem key={i + 1} value={i + 1}>
                        {dayjs().month(i).format('MMMM')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControl fullWidth>
                  <InputLabel>Year</InputLabel>
                  <Select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    label="Year"
                  >
                    {Array.from({ length: 5 }, (_, i) => {
                      const year = dayjs().year() - 2 + i;
                      return (
                        <MenuItem key={year} value={year}>
                          {year}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Chip
                  label={`Status: ${timesheet?.status || 'Draft'}`}
                  color={getStatusColor(timesheet?.status || 'draft')}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <Button
                  variant="contained"
                  onClick={() => setDialogOpen(true)}
                  disabled={timesheet?.status !== 'draft'}
                >
                  Add Entry
                </Button>
                {timesheet?.status === 'draft' && (
                  <Button
                    variant="outlined"
                    onClick={submitTimesheet}
                    sx={{ ml: 1 }}
                    disabled={loading}
                  >
                    Submit Timesheet
                  </Button>
                )}
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Timesheet Entries
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Check In</TableCell>
                    <TableCell>Check Out</TableCell>
                    <TableCell>Break</TableCell>
                    <TableCell>Total Hours</TableCell>
                    <TableCell>Overtime</TableCell>
                    <TableCell>Notes</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {timesheet?.entries.map((entry, index) => (
                    <TableRow key={index}>
                      <TableCell>{dayjs(entry.date).format('MMM DD, YYYY')}</TableCell>
                      <TableCell>{entry.checkIn}</TableCell>
                      <TableCell>{entry.checkOut}</TableCell>
                      <TableCell>
                        {entry.breakStart && entry.breakEnd 
                          ? `${entry.breakStart} - ${entry.breakEnd}`
                          : 'No break'
                        }
                      </TableCell>
                      <TableCell>{entry.totalHours}</TableCell>
                      <TableCell>{entry.overtime}</TableCell>
                      <TableCell>{entry.notes}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* Add/Edit Entry Dialog */}
        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add Timesheet Entry</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <DatePicker
                  label="Date"
                  value={selectedDate}
                  onChange={handleDateChange}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Check In"
                  type="time"
                  value={currentEntry.checkIn || ''}
                  onChange={(e) => handleEntryChange('checkIn', e.target.value)}
                  onBlur={calculateHours}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Check Out"
                  type="time"
                  value={currentEntry.checkOut || ''}
                  onChange={(e) => handleEntryChange('checkOut', e.target.value)}
                  onBlur={calculateHours}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Break Start"
                  type="time"
                  value={currentEntry.breakStart || ''}
                  onChange={(e) => handleEntryChange('breakStart', e.target.value)}
                  onBlur={calculateHours}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="Break End"
                  type="time"
                  value={currentEntry.breakEnd || ''}
                  onChange={(e) => handleEntryChange('breakEnd', e.target.value)}
                  onBlur={calculateHours}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={currentEntry.notes || ''}
                  onChange={(e) => handleEntryChange('notes', e.target.value)}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={saveEntry} variant="contained" disabled={loading}>
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default Timesheet;
