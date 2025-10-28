# 🔒 Security & Authentication Setup Guide

## Overview
Your Cafe Finder application now has comprehensive security and authentication features implemented with MongoDB Atlas as the database backend.

## ✅ Implemented Security Features

### 1. **User Authentication**
- **Email/Password Authentication**: Secure registration and login with bcrypt password hashing
- **Google OAuth 2.0**: Ready for Google Sign-In integration
- **JWT Tokens**: Secure, stateless authentication with configurable expiration
- **Password Validation**: Enforced minimum requirements and strength checking

### 2. **Input Validation & Sanitization**
- **Server-side Validation**: Comprehensive input validation for all user inputs
- **XSS Protection**: Input sanitization to prevent cross-site scripting attacks
- **Email Validation**: Proper email format validation and normalization
- **Phone Number Validation**: International phone number format validation

### 3. **API Security**
- **Rate Limiting**: Different limits for general API and authentication endpoints
- **CORS Configuration**: Properly configured cross-origin resource sharing
- **Helmet.js**: Security headers for protection against common vulnerabilities
- **Request Size Limits**: Protection against large payload attacks

### 4. **Database Security**
- **MongoDB Atlas**: Secure cloud database with encryption at rest
- **Connection Security**: SSL/TLS encrypted connections
- **User Model Security**: Proper indexing and field validation
- **Password Hashing**: bcrypt with configurable salt rounds

### 5. **Error Handling**
- **Secure Error Messages**: No sensitive information leaked in error responses
- **Structured Error Codes**: Consistent error handling across the application
- **Logging**: Security event logging for monitoring

## 🚀 Setup Instructions

### 1. **Environment Variables**
Copy the example environment files and update with your values:

```bash
# Server environment
cp server/.env.example server/.env

# Frontend environment  
cp .env.example .env
```

### 2. **Google OAuth Setup** (Optional but Recommended)

1. **Go to Google Cloud Console**: https://console.cloud.google.com
2. **Create or Select Project**: Create a new project or select existing one
3. **Enable APIs**:
   - Google Identity API
   - Google+ API (if needed)
4. **Create OAuth 2.0 Credentials**:
   - Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
   - Application type: Web application
   - Authorized JavaScript origins: `http://localhost:8080`, `http://localhost:5173`
   - Authorized redirect URIs: `http://localhost:8080`, `http://localhost:5173`
5. **Update Environment Variables**:
   ```bash
   # In server/.env
   GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   
   # In .env (frontend)
   VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
   VITE_GOOGLE_OAUTH_ENABLED=true
   ```

### 3. **Security Configuration**

Update these security settings in `server/.env`:

```bash
# Strong JWT secret (generate a random 64+ character string)
JWT_SECRET=your-super-secure-jwt-secret-key-here-make-it-long-and-random

# Password hashing strength (12 is recommended for production)
BCRYPT_ROUNDS=12

# Rate limiting (adjust based on your needs)
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100  # 100 requests per window
AUTH_RATE_LIMIT_MAX=10       # 10 auth attempts per window
```

## 🔐 API Endpoints

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/google` - Google OAuth login
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/logout` - User logout

### Protected Endpoints
All user-specific endpoints require authentication:
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/favorites` - Add/remove favorites
- `GET /api/users/favorites` - Get user favorites
- `POST /api/users/search-history` - Add search to history
- `GET /api/users/search-history` - Get search history

## 🛡️ Security Best Practices Implemented

### 1. **Password Security**
- Minimum 6 characters with strength validation
- bcrypt hashing with salt rounds
- No password storage in plain text
- Secure password reset flow ready

### 2. **Token Security**
- JWT tokens with expiration
- Secure token storage in localStorage
- Token validation on every protected request
- Automatic token refresh capability

### 3. **Input Security**
- All inputs validated and sanitized
- SQL injection prevention (NoSQL injection for MongoDB)
- XSS attack prevention
- CSRF protection through proper CORS setup

### 4. **API Security**
- Rate limiting to prevent abuse
- Request size limits
- Proper HTTP status codes
- Security headers via Helmet.js

## 🚨 Security Checklist

- [ ] Update all default passwords and secrets
- [ ] Configure Google OAuth credentials
- [ ] Set up proper CORS origins for production
- [ ] Enable HTTPS in production
- [ ] Set up monitoring and logging
- [ ] Configure backup strategies
- [ ] Set up rate limiting alerts
- [ ] Review and test all authentication flows

## 📝 Usage Examples

### Frontend Authentication
```typescript
import { useAuth } from './hooks/useMongoAuth';

const { user, signIn, signUp, signInWithGoogle, signOut } = useAuth();

// Email/Password Sign In
await signIn('user@example.com', 'password123');

// Google Sign In
await signInWithGoogle();

// Sign Up
await signUp('user@example.com', 'password123', 'John Doe');
```

### API Requests with Authentication
```typescript
const token = localStorage.getItem('token');

const response = await fetch('/api/users/profile', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

## 🔧 Troubleshooting

### Common Issues:
1. **Google OAuth not working**: Check client ID configuration and domain authorization
2. **CORS errors**: Verify CLIENT_URL in server environment matches frontend URL
3. **Token expired**: Implement token refresh or redirect to login
4. **Rate limiting**: Adjust limits in environment variables if needed

## 📞 Support
For security-related questions or issues, please review this documentation and check the implementation in the codebase.

---

**Note**: This setup provides production-ready security features. Always keep your environment variables secure and never commit them to version control.