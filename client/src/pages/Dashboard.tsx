import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Paper
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Event as EventIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

interface DashboardStats {
  currentMonth: {
    totalHours: number;
    totalOvertime: number;
    workingDays: number;
  };
  leaveRequests: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Initialize with default values
        setStats({
          currentMonth: {
            totalHours: 0,
            totalOvertime: 0,
            workingDays: 0
          },
          leaveRequests: {
            total: 0,
            pending: 0,
            approved: 0,
            rejected: 0
          }
        });
        setNotifications([]);

        // Try to fetch data, but don't fail if endpoints don't exist
        try {
          const statsResponse = await axios.get(`/api/users/${user?.id}/stats`);
          if (statsResponse.data) {
            setStats(statsResponse.data);
          }
        } catch (statsError) {
          console.log('Stats endpoint not available yet');
        }

        try {
          const notificationsResponse = await axios.get('/api/notifications?limit=5');
          if (notificationsResponse.data) {
            setNotifications(notificationsResponse.data);
          }
        } catch (notificationsError) {
          console.log('Notifications endpoint not available yet');
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  if (loading) {
    return <Box>Loading...</Box>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome back, {user?.firstName}!
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Here's what's happening with your work today.
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Stats Cards */}
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                  <ScheduleIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Total Hours
                  </Typography>
                  <Typography variant="h4">
                    {stats?.currentMonth.totalHours || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                  <CheckCircleIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Overtime Hours
                  </Typography>
                  <Typography variant="h4">
                    {stats?.currentMonth.totalOvertime || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                  <EventIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Working Days
                  </Typography>
                  <Typography variant="h4">
                    {stats?.currentMonth.workingDays || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                  <PendingIcon />
                </Avatar>
                <Box>
                  <Typography color="text.secondary" gutterBottom>
                    Pending Leaves
                  </Typography>
                  <Typography variant="h4">
                    {stats?.leaveRequests.pending || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Leave Requests Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Leave Requests Summary
            </Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              <Chip
                label={`Total: ${stats?.leaveRequests.total || 0}`}
                color="default"
                variant="outlined"
              />
              <Chip
                label={`Pending: ${stats?.leaveRequests.pending || 0}`}
                color="warning"
                variant="outlined"
              />
              <Chip
                label={`Approved: ${stats?.leaveRequests.approved || 0}`}
                color="success"
                variant="outlined"
              />
              <Chip
                label={`Rejected: ${stats?.leaveRequests.rejected || 0}`}
                color="error"
                variant="outlined"
              />
            </Box>
          </Paper>
        </Grid>

        {/* Recent Notifications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Notifications
            </Typography>
            <List>
              {notifications && notifications.length > 0 ? (
                notifications.map((notification) => (
                  <ListItem key={notification._id} divider>
                    <ListItemAvatar>
                      <Avatar>
                        <PersonIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={notification.title}
                      secondary={notification.message}
                    />
                    {!notification.isRead && (
                      <Chip label="New" color="primary" size="small" />
                    )}
                  </ListItem>
                ))
              ) : (
                <ListItem>
                  <ListItemText primary="No notifications" />
                </ListItem>
              )}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
