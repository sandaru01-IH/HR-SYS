import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline, Box } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Timesheet from './pages/Timesheet';
import LeaveRequest from './pages/LeaveRequest';
import Attendance from './pages/Attendance';
import Messages from './pages/Messages';
import Notifications from './pages/Notifications';
import Analytics from './pages/Analytics';
import Performance from './pages/Performance';
import SalaryManagement from './pages/SalaryManagement';
import Profile from './pages/Profile';
import HRDashboard from './pages/HRDashboard';
import EmployeeManagement from './pages/EmployeeManagement';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="timesheet" element={<Timesheet />} />
        <Route path="leave-request" element={<LeaveRequest />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="messages" element={<Messages />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="performance" element={<Performance />} />
        <Route path="profile" element={<Profile />} />
        {user?.role === 'hr' || user?.role === 'admin' ? (
          <>
            <Route path="hr-dashboard" element={<HRDashboard />} />
            <Route path="employee-management" element={<EmployeeManagement />} />
            <Route path="salary-management" element={<SalaryManagement />} />
          </>
        ) : null}
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <AppRoutes />
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </Box>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
