import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  TextField,
  Button,
  Chip,
  Grid,
  Paper,
  Divider,
  Badge
} from '@mui/material';
import {
  Send as SendIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

interface Message {
  _id: string;
  senderId: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
    profilePicture?: string;
    role: string;
  };
  recipientId: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
    profilePicture?: string;
    role: string;
  };
  message: string;
  messageType: string;
  priority: string;
  isRead: boolean;
  createdAt: string;
}

interface Conversation {
  _id: string;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
    profilePicture?: string;
    role: string;
  };
  lastMessage: Message;
  unreadCount: number;
}

const Messages: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      setConversationsLoading(true);
      console.log('Fetching conversations...');
      const response = await axios.get('/api/messages/conversations');
      console.log('Conversations response:', response.data);
      setConversations(response.data || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setConversations([]);
    } finally {
      setConversationsLoading(false);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    try {
      const response = await axios.get(`/api/messages?conversationWith=${conversationId}`);
      setMessages(response.data || []);
      
      // Mark messages as read
      try {
        await axios.put(`/api/messages/conversation/${conversationId}/read-all`);
      } catch (readError) {
        console.log('Could not mark messages as read:', readError);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      setLoading(true);
      const response = await axios.post('/api/messages/send', {
        recipientId: selectedConversation,
        message: newMessage.trim(),
        priority: 'medium'
      });
      
      if (response.data) {
        setNewMessage('');
        // Refresh messages and conversations
        await fetchMessages(selectedConversation);
        await fetchConversations();
      }
    } catch (error: any) {
      console.error('Error sending message:', error);
      alert(error.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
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

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return '#d32f2f';
      case 'hr': return '#1976d2';
      case 'manager': return '#388e3c';
      case 'employee': return '#7b1fa2';
      default: return '#666';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Messages
      </Typography>

      <Grid container spacing={2} sx={{ height: '70vh' }}>
        {/* Conversations List */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Conversations
              </Typography>
              {conversationsLoading ? (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%" minHeight={200}>
                  <Typography>Loading conversations...</Typography>
                </Box>
              ) : conversations.length === 0 ? (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%" minHeight={200} flexDirection="column">
                  <Typography color="text.secondary" gutterBottom>
                    No conversations yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" textAlign="center">
                    Start a conversation by selecting a user from the employee list
                  </Typography>
                </Box>
              ) : (
                <List>
                  {conversations.map((conversation) => (
                  <ListItem
                    key={conversation._id}
                    button
                    selected={selectedConversation === conversation.user._id}
                    onClick={() => setSelectedConversation(conversation.user._id)}
                    sx={{
                      borderRadius: 1,
                      mb: 1,
                      '&.Mui-selected': {
                        backgroundColor: 'primary.main',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: 'primary.dark',
                        }
                      }
                    }}
                  >
                    <ListItemAvatar>
                      <Badge
                        overlap="circular"
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        badgeContent={
                          conversation.unreadCount > 0 ? (
                            <Chip
                              label={conversation.unreadCount}
                              size="small"
                              color="error"
                              sx={{ minWidth: 20, height: 20, fontSize: '0.75rem' }}
                            />
                          ) : null
                        }
                      >
                        <Avatar
                          src={conversation.user.profilePicture}
                          sx={{
                            bgcolor: getRoleColor(conversation.user.role),
                            width: 40,
                            height: 40
                          }}
                        >
                          {conversation.user.firstName.charAt(0)}{conversation.user.lastName.charAt(0)}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="subtitle2">
                            {conversation.user.firstName} {conversation.user.lastName}
                          </Typography>
                          <Chip
                            label={conversation.user.role}
                            size="small"
                            sx={{
                              bgcolor: getRoleColor(conversation.user.role),
                              color: 'white',
                              fontSize: '0.7rem'
                            }}
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: 200
                            }}
                          >
                            {conversation.lastMessage.message}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatTime(conversation.lastMessage.createdAt)}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Messages Area */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {selectedConversation ? (
              <>
                <CardContent sx={{ flexGrow: 1, overflow: 'auto', pb: 1 }}>
                  {messages.map((message) => (
                    <Box
                      key={message._id}
                      sx={{
                        display: 'flex',
                        justifyContent: message.senderId._id === user?.id ? 'flex-end' : 'flex-start',
                        mb: 2
                      }}
                    >
                      <Paper
                        sx={{
                          p: 2,
                          maxWidth: '70%',
                          bgcolor: message.senderId._id === user?.id ? 'primary.main' : 'grey.100',
                          color: message.senderId._id === user?.id ? 'white' : 'text.primary',
                          borderRadius: 2
                        }}
                      >
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          <Typography variant="caption">
                            {message.senderId.firstName} {message.senderId.lastName}
                          </Typography>
                          {message.priority !== 'medium' && (
                            <Chip
                              label={message.priority}
                              size="small"
                              color={getPriorityColor(message.priority)}
                              sx={{ fontSize: '0.6rem', height: 16 }}
                            />
                          )}
                          <Typography variant="caption" sx={{ ml: 'auto' }}>
                            {formatTime(message.createdAt)}
                          </Typography>
                        </Box>
                        <Typography variant="body2">
                          {message.message}
                        </Typography>
                      </Paper>
                    </Box>
                  ))}
                  <div ref={messagesEndRef} />
                </CardContent>

                <Divider />

                <CardContent>
                  <Box display="flex" gap={1}>
                    <TextField
                      fullWidth
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage();
                        }
                      }}
                      multiline
                      maxRows={3}
                    />
                    <Button
                      variant="contained"
                      onClick={sendMessage}
                      disabled={!newMessage.trim() || loading}
                      startIcon={<SendIcon />}
                    >
                      Send
                    </Button>
                  </Box>
                </CardContent>
              </>
            ) : (
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                <Typography variant="h6" color="text.secondary">
                  Select a conversation to start messaging
                </Typography>
              </CardContent>
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Messages;
