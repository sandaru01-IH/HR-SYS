# HR Management System - Complete Setup Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies
```bash
# Install all dependencies at once
npm run install-all
```

### Step 2: Configure Environment
```bash
# Navigate to server directory
cd server

# Copy the example environment file
cp env.example .env

# Edit the .env file with your settings
# (Use any text editor like Notepad, VS Code, etc.)
```

### Step 3: Set Up Your .env File

Open `server/.env` and configure these essential settings:

```env
# Server Configuration
PORT=5000

# Database (Use default for local development)
MONGODB_URI=mongodb://localhost:27017/hr-management

# JWT Secret (IMPORTANT: Generate a secure one!)
JWT_SECRET=your_super_secure_jwt_secret_key_here

# Email Settings (For notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

## 🔐 JWT Secret Setup

### What is JWT Secret?
JWT secret is used to secure user authentication tokens. It's like a master key for your system.

### Generate a Secure JWT Secret:

**Option 1: Using Command Line (Recommended)**
```bash
# Run this command to generate a secure secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Option 2: Manual Generation**
Create a long, random string with at least 64 characters:
```
JWT_SECRET=a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

## 📧 Email Configuration

### For Gmail (Easiest Option):

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to [Google Account Settings](https://myaccount.google.com/)
   - Security → 2-Step Verification → App passwords
   - Select "Mail" and generate password
   - Use this 16-character password in your .env file

### Example Gmail Configuration:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_company@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop  # 16-character app password
```

### For Other Email Providers:

**Outlook/Hotmail:**
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your_email@outlook.com
EMAIL_PASS=your_password
```

**Custom SMTP:**
```env
EMAIL_HOST=mail.yourdomain.com
EMAIL_PORT=587
EMAIL_USER=hr@yourdomain.com
EMAIL_PASS=your_password
```

## 🗄️ Database Setup

### Option 1: Local MongoDB (Recommended for Development)

1. **Install MongoDB**:
   - Download from [MongoDB Website](https://www.mongodb.com/try/download/community)
   - Install and start MongoDB service
   - Default connection: `mongodb://localhost:27017`

2. **Use Default Settings**:
   ```env
   MONGODB_URI=mongodb://localhost:27017/hr-management
   ```

### Option 2: MongoDB Atlas (Cloud Database)

1. **Create Free Account** at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. **Create Cluster** (Free tier available)
3. **Get Connection String**:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hr-management?retryWrites=true&w=majority
   ```

## 🚀 Running the Application

### Start Everything at Once:
```bash
# From the root directory
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend on http://localhost:3000

### Manual Start (If needed):
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend  
cd client
npm start
```

## 👤 Creating Your First Admin User

Since this is a new system, you'll need to create an admin user. You can do this in two ways:

### Method 1: Using API (Recommended)
```bash
# Use curl or Postman to create admin user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "ADMIN001",
    "firstName": "Admin",
    "lastName": "User", 
    "email": "admin@company.com",
    "password": "admin123",
    "role": "admin",
    "department": "IT",
    "position": "System Administrator"
  }'
```

### Method 2: Using Database Directly
1. Open MongoDB Compass or command line
2. Connect to your database
3. Insert admin user document

## ✅ Verification Steps

### 1. Check Backend is Running:
- Visit: http://localhost:5000
- Should see server running message

### 2. Check Frontend is Running:
- Visit: http://localhost:3000
- Should see login page

### 3. Test Database Connection:
- Check server console for "MongoDB connected successfully"

### 4. Test Email (Optional):
- Try creating a user to test email notifications

## 🔧 Troubleshooting

### Common Issues and Solutions:

**1. "MongoDB connection failed"**
- Ensure MongoDB is running
- Check connection string in .env
- Verify MongoDB service is started

**2. "Email authentication failed"**
- Check email credentials
- For Gmail: Ensure 2FA is enabled and app password is used
- Verify SMTP settings

**3. "JWT token invalid"**
- Ensure JWT_SECRET is set in .env
- Check if secret is long enough (64+ characters)
- Restart server after changing JWT_SECRET

**4. "Port already in use"**
- Change PORT in .env file
- Kill existing processes using the port

**5. "Module not found"**
- Run `npm install` in both server and client directories
- Check if all dependencies are installed

## 📱 Mobile Access

Once running, your HR system can be accessed from:
- **Desktop**: http://localhost:3000
- **Mobile**: http://your-ip-address:3000
- **Tablet**: Same URL as mobile

## 🎯 Next Steps After Setup

1. **Create Admin User** (as shown above)
2. **Login** with admin credentials
3. **Create Employee Accounts** through the HR dashboard
4. **Configure Departments** and organizational structure
5. **Set up Managers** and reporting relationships
6. **Train Users** on the system features

## 🆘 Need Help?

If you encounter any issues:

1. **Check the console logs** for error messages
2. **Verify all environment variables** are set correctly
3. **Ensure MongoDB is running** and accessible
4. **Test email settings** with a simple test
5. **Check firewall settings** if accessing from other devices

## 🎉 You're Ready!

Once everything is set up, you'll have a fully functional HR Management System that can:
- Track employee timesheets
- Manage leave requests
- Handle approval workflows
- Provide mobile access
- Generate reports and analytics

Your office workers can start using it immediately for all their HR needs!

