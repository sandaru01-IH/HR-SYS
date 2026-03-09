# Environment Setup Guide

## Step 1: Create Environment File

Create a `.env` file in the `server` directory with the following content:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hr-management
JWT_SECRET=your_super_secure_jwt_secret_key_here_change_this_in_production
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here
FRONTEND_URL=http://localhost:3000
```

## Step 2: Configure JWT Secret

### What is JWT Secret?
JWT (JSON Web Token) secret is used to sign and verify authentication tokens. It should be a long, random, and secure string.

### How to Generate a Secure JWT Secret:

#### Option 1: Using Node.js (Recommended)
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

#### Option 2: Using OpenSSL
```bash
openssl rand -hex 64
```

#### Option 3: Online Generator
Visit: https://generate-secret.vercel.app/64

### Example JWT Secret:
```
JWT_SECRET=a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

## Step 3: Configure Email Settings

### For Gmail (Recommended for Development)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Use this password in your `.env` file

### Email Configuration Options:

#### Gmail Configuration:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_character_app_password
```

#### Outlook/Hotmail Configuration:
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your_email@outlook.com
EMAIL_PASS=your_password
```

#### Custom SMTP Server:
```env
EMAIL_HOST=your_smtp_server.com
EMAIL_PORT=587
EMAIL_USER=your_email@yourdomain.com
EMAIL_PASS=your_password
```

## Step 4: Database Configuration

### Local MongoDB:
```env
MONGODB_URI=mongodb://localhost:27017/hr-management
```

### MongoDB Atlas (Cloud):
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hr-management?retryWrites=true&w=majority
```

## Step 5: Complete .env File Example

```env
# Server Configuration
PORT=5000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/hr-management

# JWT Secret (Generate a secure one!)
JWT_SECRET=a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef

# Email Configuration (Gmail Example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_company_email@gmail.com
EMAIL_PASS=your_16_character_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

## Step 6: Security Best Practices

### JWT Secret Security:
- Use at least 64 characters
- Use a mix of letters, numbers, and symbols
- Never commit the secret to version control
- Use different secrets for development and production

### Email Password Security:
- Use app-specific passwords when possible
- Never use your main account password
- Consider using a dedicated email account for the application

## Step 7: Testing Your Configuration

### Test Database Connection:
```bash
cd server
npm run dev
```

Look for: "MongoDB connected successfully"

### Test Email Configuration:
The system will automatically test email configuration when sending notifications.

## Troubleshooting

### Common Issues:

1. **MongoDB Connection Failed**:
   - Ensure MongoDB is running
   - Check the connection string
   - Verify database permissions

2. **Email Authentication Failed**:
   - Verify email credentials
   - Check if 2FA is enabled (for Gmail)
   - Ensure app password is correct

3. **JWT Token Issues**:
   - Ensure JWT_SECRET is set
   - Check if the secret is long enough
   - Verify the secret doesn't contain special characters that need escaping

### Production Considerations:

1. **Use Environment Variables**: Never hardcode secrets
2. **Use Strong Secrets**: Generate cryptographically secure secrets
3. **Use HTTPS**: Always use HTTPS in production
4. **Database Security**: Use connection strings with authentication
5. **Email Security**: Use dedicated email services for production

## Quick Setup Commands:

```bash
# 1. Navigate to server directory
cd server

# 2. Create .env file
cp env.example .env

# 3. Edit the .env file with your settings
# (Use any text editor to modify the values)

# 4. Generate a secure JWT secret
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"

# 5. Start the server
npm run dev
```

Your HR Management System will be ready to use once these settings are configured!

