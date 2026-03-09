import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Button,
  Alert,
  IconButton,
  Menu,
  MenuItem,
  Badge
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Work as WorkIcon,
  Event as EventIcon
} from '@mui/icons-material';
import axios from 'axios';

interface Notification {
  _id: string;
  recipientId: string;
  message: string;
  type: 'leave_request' | 'timesheet' | 'attendance' | 'general' | 'urgent';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isRead: boolean;
  createdAt: string;
  relatedId?: string;
  relatedType?: string;
  senderId?: {
    firstName: string;
    lastName: string;
  };
}

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'urgent'>('all');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get('/api/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setMessage({ type: 'error', text: 'Failed to fetch notifications' });
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await axios.put(`/api/notifications/${notificationId}/read`);
      setNotifications(prev => 
        prev.map(notif => 
          notif._id === notificationId ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/mark-all-read');
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, isRead: true }))
      );
      setMessage({ type: 'success', text: 'All notifications marked as read' });
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      setMessage({ type: 'error', text: 'Failed to mark all notifications as read' });
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await axios.delete(`/api/notifications/${notificationId}`);
      setNotifications(prev => prev.filter(notif => notif._id !== notificationId));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'leave_request': return <EventIcon color="primary" />;
      case 'timesheet': return <ScheduleIcon color="info" />;
      case 'attendance': return <WorkIcon color="success" />;
      case 'urgent': return <NotificationsIcon color="error" />;
      default: return <PersonIcon />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'default';
      default: return 'default';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'leave_request': return 'primary';
      case 'timesheet': return 'info';
      case 'attendance': return 'success';
      case 'urgent': return 'error';
      default: return 'default';
    }
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'unread') return !notif.isRead;
    if (filter === 'urgent') return notif.priority === 'urgent';
    return true;
  });

  const unreadCount = notifications.filter(notif => !notif.isRead).length;
  const urgentCount = notifications.filter(notif => notif.priority === 'urgent' && !notif.isRead).length;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);

    if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Notifications
        </Typography>
        <Box display="flex" gap={2} alignItems="center">
          <Button
            variant="outlined"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark All as Read
          </Button>
          <IconButton
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <Badge badgeContent={unreadCount} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>
        </Box>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => { setFilter('all'); setAnchorEl(null); }}>
          All Notifications ({notifications.length})
        </MenuItem>
        <MenuItem onClick={() => { setFilter('unread'); setAnchorEl(null); }}>
          Unread ({unreadCount})
        </MenuItem>
        <MenuItem onClick={() => { setFilter('urgent'); setAnchorEl(null); }}>
          Urgent ({urgentCount})
        </MenuItem>
      </Menu>

      {message && (
        <Alert 
          severity={message.type} 
          sx={{ mb: 2 }}
          onClose={() => setMessage(null)}
        >
          {message.text}
        </Alert>
      )}

      {/* Filter Chips */}
      <Box mb={2}>
        <Chip
          label="All"
          color={filter === 'all' ? 'primary' : 'default'}
          onClick={() => setFilter('all')}
          sx={{ mr: 1 }}
        />
        <Chip
          label={`Unread (${unreadCount})`}
          color={filter === 'unread' ? 'primary' : 'default'}
          onClick={() => setFilter('unread')}
          sx={{ mr: 1 }}
        />
        <Chip
          label={`Urgent (${urgentCount})`}
          color={filter === 'urgent' ? 'error' : 'default'}
          onClick={() => setFilter('urgent')}
        />
      </Box>

      {/* Notifications List */}
      <Card>
        <CardContent>
          {filteredNotifications.length === 0 ? (
            <Box textAlign="center" py={4}>
              <NotificationsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No notifications found
              </Typography>
            </Box>
          ) : (
            <List>
              {filteredNotifications.map((notification) => (
                <ListItem
                  key={notification._id}
                  sx={{
                    bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                    borderLeft: notification.priority === 'urgent' ? '4px solid' : 'none',
                    borderLeftColor: notification.priority === 'urgent' ? 'error.main' : 'transparent',
                    mb: 1,
                    borderRadius: 1
                  }}
                >
                  <ListItemIcon>
                    {getNotificationIcon(notification.type)}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Typography variant="subtitle1">
                          {notification.message}
                        </Typography>
                        <Chip
                          label={notification.type.replace('_', ' ')}
                          color={getTypeColor(notification.type)}
                          size="small"
                        />
                        <Chip
                          label={notification.priority}
                          color={getPriorityColor(notification.priority)}
                          size="small"
                        />
                        {!notification.isRead && (
                          <Chip
                            label="New"
                            color="primary"
                            size="small"
                          />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" color="text.secondary">
                          {formatTime(notification.createdAt)}
                          {notification.senderId && (
                            <> • From {notification.senderId.firstName} {notification.senderId.lastName}</>
                          )}
                        </Typography>
                        <Box>
                          {!notification.isRead && (
                            <IconButton
                              size="small"
                              onClick={() => markAsRead(notification._id)}
                              sx={{ mr: 1 }}
                            >
                              <CheckIcon />
                            </IconButton>
                          )}
                          <IconButton
                            size="small"
                            onClick={() => deleteNotification(notification._id)}
                          >
                            <CancelIcon />
                          </IconButton>
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default Notifications;
