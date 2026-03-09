# HR Management System

A comprehensive web-based HR Management System built with React, Node.js, and MongoDB. This system provides complete functionality for employee timesheet management, leave requests, and HR administration.

## Features

### Employee Features
- **User Authentication**: Secure login with role-based access
- **Timesheet Management**: Track daily work hours, breaks, and overtime
- **Leave Requests**: Submit and track leave requests with approval workflow
- **Profile Management**: Update personal information and view leave balances
- **Dashboard**: Overview of work statistics and recent activities

### Manager Features
- **Team Management**: View and manage team members
- **Approval Workflow**: Approve/reject timesheets and leave requests
- **Team Analytics**: Monitor team performance and attendance

### HR Features
- **Employee Management**: Create, update, and manage employee profiles
- **Leave Balance Management**: Track and update employee leave balances
- **System Analytics**: Comprehensive reporting and dashboard
- **Approval Workflow**: Final approval for leave requests

### System Features
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Real-time Notifications**: Instant updates for approvals and submissions
- **Role-based Access**: Different interfaces based on user roles
- **Secure Authentication**: JWT-based authentication with password hashing

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Material-UI (MUI)** for modern, responsive UI components
- **React Router** for navigation
- **Axios** for API communication
- **React Toastify** for notifications

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **Express Validator** for input validation

### Database Models
- **Users**: Employee profiles with role-based access
- **Timesheets**: Daily work hour tracking
- **Leave Requests**: Leave management with approval workflow
- **Notifications**: System notifications and alerts

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd hr-management-system
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Configuration
Create a `.env` file in the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hr-management
JWT_SECRET=your_jwt_secret_key_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
FRONTEND_URL=http://localhost:3000
```

### 4. Database Setup
Make sure MongoDB is running on your system. The application will automatically create the necessary collections.

### 5. Run the Application

#### Development Mode (Recommended)
```bash
# From the root directory
npm run dev
```

This will start both the backend server (port 5000) and frontend (port 3000) concurrently.

#### Manual Setup
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

### 6. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Initial Setup

### 1. Create Admin User
Since this is a new system, you'll need to create an admin user manually in the database or through the API.

```javascript
// Example admin user creation via API
POST /api/auth/register
{
  "employeeId": "ADMIN001",
  "firstName": "Admin",
  "lastName": "User",
  "email": "admin@company.com",
  "password": "admin123",
  "role": "admin",
  "department": "IT",
  "position": "System Administrator"
}
```

### 2. User Roles
- **Employee**: Basic access to timesheet and leave management
- **Manager**: Can approve team timesheets and leave requests
- **HR**: Full access to employee management and system administration
- **Admin**: Complete system access

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (HR/Admin only)
- `GET /api/auth/me` - Get current user info

### Users
- `GET /api/users` - Get all users (HR/Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id/stats` - Get user statistics

### Timesheets
- `GET /api/timesheets/:year/:month` - Get timesheet for specific month
- `POST /api/timesheets/entry` - Add/update timesheet entry
- `POST /api/timesheets/submit/:year/:month` - Submit timesheet for approval
- `GET /api/timesheets` - Get all timesheets (filtered by role)
- `POST /api/timesheets/:id/approve` - Approve/reject timesheet

### Leave Requests
- `POST /api/leaves` - Create leave request
- `GET /api/leaves` - Get leave requests (filtered by role)
- `GET /api/leaves/:id` - Get specific leave request
- `POST /api/leaves/:id/manager-approval` - Manager approval
- `POST /api/leaves/:id/hr-approval` - HR approval
- `POST /api/leaves/:id/cancel` - Cancel leave request

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `GET /api/notifications/unread-count` - Get unread count

## Usage Guide

### For Employees
1. **Login** with your credentials
2. **Dashboard** - View your work summary and recent activities
3. **Timesheet** - Log daily work hours and submit monthly timesheets
4. **Leave Request** - Submit leave requests and track approval status
5. **Profile** - Update personal information and view leave balance

### For Managers
1. **Team Overview** - Monitor team timesheets and leave requests
2. **Approvals** - Review and approve team submissions
3. **Team Analytics** - Track team performance and attendance

### For HR/Admin
1. **Employee Management** - Create and manage employee profiles
2. **System Administration** - Configure departments, roles, and policies
3. **Reports** - Generate comprehensive reports and analytics
4. **Approvals** - Final approval for leave requests and timesheets

## Mobile Compatibility

The system is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones
- Progressive Web App (PWA) capabilities

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Role-based Access**: Different access levels based on user roles
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for secure cross-origin requests

## Deployment

### Production Deployment
1. **Build the frontend**:
   ```bash
   cd client
   npm run build
   ```

2. **Set up production environment variables**
3. **Configure MongoDB for production**
4. **Set up reverse proxy (nginx) for serving the application**
5. **Configure SSL certificates for HTTPS**

### Docker Deployment
```dockerfile
# Example Dockerfile for the backend
FROM node:16-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm install
COPY server/ .
EXPOSE 5000
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Future Enhancements

- **Mobile App**: Native mobile applications for iOS and Android
- **Advanced Reporting**: More detailed analytics and reporting features
- **Integration**: Integration with payroll systems and other HR tools
- **Automation**: Automated workflows and notifications
- **Multi-language Support**: Internationalization support
- **Advanced Security**: Two-factor authentication and advanced security features

---

**Built with ❤️ for modern HR management needs**

