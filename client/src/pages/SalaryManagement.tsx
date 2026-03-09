import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Print as PrintIcon,
  Download as DownloadIcon,
  Calculate as CalculateIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
  employeeId: string;
  department: string;
  position: string;
  salary: {
    amount: number;
    currency: string;
    paymentMethod: string;
  };
  workLocation: string;
}

interface SalaryCalculation {
  employeeId: string;
  basicSalary: number;
  overtimeHours: number;
  overtimePay: number;
  leaveDeduction: number;
  attendanceBonus: number;
  totalDeductions: number;
  netSalary: number;
  grossSalary: number;
  month: string;
  year: number;
}

const SalaryManagement: React.FC = () => {
  const { user } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [salaryCalculations, setSalaryCalculations] = useState<SalaryCalculation[]>([]);
  const [loading, setLoading] = useState(false);
  const [calculationsLoading, setCalculationsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [calculationDialog, setCalculationDialog] = useState(false);

  useEffect(() => {
    if (user?.role === 'hr' || user?.role === 'admin') {
      fetchEmployees();
      // Initialize with empty array to prevent errors
      setSalaryCalculations([]);
      fetchSalaryCalculations();
    }
  }, [user, selectedMonth, selectedYear]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/users');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
      setMessage({ type: 'error', text: 'Failed to fetch employees' });
    }
  };

  const fetchSalaryCalculations = async () => {
    try {
      setCalculationsLoading(true);
      const response = await axios.get(`/api/salary/calculations?month=${selectedMonth}&year=${selectedYear}`);
      setSalaryCalculations(response.data || []);
    } catch (error) {
      console.error('Error fetching salary calculations:', error);
      setMessage({ type: 'error', text: 'Failed to fetch salary calculations' });
      setSalaryCalculations([]);
    } finally {
      setCalculationsLoading(false);
    }
  };

  const calculateSalary = async (employee: Employee) => {
    try {
      setLoading(true);
      await axios.post('/api/salary/calculate', {
        employeeId: employee._id,
        month: selectedMonth,
        year: selectedYear
      });
      
      setMessage({ type: 'success', text: 'Salary calculated successfully' });
      setCalculationDialog(false);
      fetchSalaryCalculations();
    } catch (error: any) {
      console.error('Error calculating salary:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to calculate salary' });
    } finally {
      setLoading(false);
    }
  };

  const generatePayslip = async (calculation: SalaryCalculation) => {
    try {
      const response = await axios.post('/api/salary/generate-payslip', {
        calculationId: calculation.employeeId,
        month: selectedMonth,
        year: selectedYear
      }, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payslip-${calculation.employeeId}-${selectedYear}-${selectedMonth}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage({ type: 'success', text: 'Payslip generated successfully' });
    } catch (error: any) {
      console.error('Error generating payslip:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to generate payslip' });
    }
  };

  const exportSalaryReport = async () => {
    try {
      const response = await axios.post('/api/salary/export-report', {
        month: selectedMonth,
        year: selectedYear
      }, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `salary-report-${selectedYear}-${selectedMonth}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage({ type: 'success', text: 'Salary report exported successfully' });
    } catch (error: any) {
      console.error('Error exporting salary report:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to export salary report' });
    }
  };

  const getMonthName = (month: number) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return months[month - 1];
  };

  if (user?.role !== 'hr' && user?.role !== 'admin') {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          Access Denied
        </Typography>
        <Alert severity="error">
          You don't have permission to access this page.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Salary Management
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={exportSalaryReport}
          >
            Export Report
          </Button>
          <Button
            variant="contained"
            startIcon={<CalculateIcon />}
            onClick={() => setCalculationDialog(true)}
          >
            Calculate All Salaries
          </Button>
        </Box>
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

      {/* Month/Year Selection */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Select Period
          </Typography>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Month</InputLabel>
                <Select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  label="Month"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <MenuItem key={i + 1} value={i + 1}>
                      {getMonthName(i + 1)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Year</InputLabel>
                <Select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  label="Year"
                >
                  {Array.from({ length: 5 }, (_, i) => {
                    const year = new Date().getFullYear() - 2 + i;
                    return (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Button
                variant="outlined"
                onClick={fetchSalaryCalculations}
                fullWidth
              >
                Refresh Data
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Salary Calculations Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Salary Calculations - {getMonthName(selectedMonth)} {selectedYear}
          </Typography>
          {calculationsLoading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <Typography>Loading salary calculations...</Typography>
            </Box>
          ) : salaryCalculations.length === 0 ? (
            <Box display="flex" justifyContent="center" py={4}>
              <Typography color="text.secondary">
                No salary calculations found for {getMonthName(selectedMonth)} {selectedYear}
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Employee</TableCell>
                    <TableCell>Department</TableCell>
                    <TableCell>Basic Salary</TableCell>
                    <TableCell>Overtime Pay</TableCell>
                    <TableCell>Deductions</TableCell>
                    <TableCell>Net Salary</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {salaryCalculations.map((calculation) => {
                  const employee = employees.find(emp => emp._id === calculation.employeeId);
                  return (
                    <TableRow key={calculation.employeeId}>
                      <TableCell>
                        {employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee'}
                        <br />
                        <Typography variant="caption" color="text.secondary">
                          {employee?.employeeId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={employee?.department || 'N/A'} size="small" />
                      </TableCell>
                      <TableCell>
                        ${(calculation.basicSalary || 0).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        ${(calculation.overtimePay || 0).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        ${(calculation.totalDeductions || 0).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Typography variant="h6" color="primary">
                          ${(calculation.netSalary || 0).toFixed(2)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label="Calculated"
                          color="success"
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="Generate Payslip">
                            <IconButton
                              size="small"
                              onClick={() => generatePayslip(calculation)}
                            >
                              <PrintIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="View Details">
                            <IconButton size="small">
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Calculate Salary Dialog */}
      <Dialog open={calculationDialog} onClose={() => setCalculationDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Calculate Salaries for {getMonthName(selectedMonth)} {selectedYear}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            This will calculate salaries for all employees for the selected period.
            The calculation includes:
          </Typography>
          <ul>
            <li>Basic salary based on employee records</li>
            <li>Overtime pay based on timesheet data</li>
            <li>Leave deductions for unpaid leave</li>
            <li>Attendance bonuses for perfect attendance</li>
            <li>Tax and other standard deductions</li>
          </ul>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            {employees.length} employees will be processed.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCalculationDialog(false)}>Cancel</Button>
          <Button 
            onClick={() => {
              // Calculate for all employees
              employees.forEach(employee => {
                calculateSalary(employee);
              });
            }} 
            variant="contained"
            disabled={loading}
          >
            Calculate All
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SalaryManagement;
