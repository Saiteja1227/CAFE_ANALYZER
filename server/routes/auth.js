const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { 
  validateRegistration, 
  validateLogin, 
  validateGoogleAuth,
  sanitizeInput 
} = require('../middleware/validation');

const router = express.Router();

// Google OAuth client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper function to generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// Helper function to format user response
const formatUserResponse = (user) => {
  return {
    id: user._id,
    email: user.email,
    name: user.name,
    picture: user.picture,
    phone: user.phone,
    preferences: user.preferences,
    createdAt: user.createdAt
  };
};

// Register
router.post('/register', sanitizeInput, validateRegistration, async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    
    // Check if user exists (case-insensitive)
    const existingUser = await User.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') }
    });
    
    if (existingUser) {
      return res.status(409).json({ 
        message: 'An account with this email already exists',
        code: 'USER_EXISTS'
      });
    }

    // Hash password with configurable rounds
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user with normalized email
    const user = new User({
      email: email.toLowerCase(),
      password: hashedPassword,
      name: name.trim(),
      phone: phone ? phone.trim() : undefined
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Log successful registration (without sensitive data)
    console.log(`New user registered: ${user.email} at ${new Date().toISOString()}`);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle duplicate key error (in case of race condition)
    if (error.code === 11000) {
      return res.status(409).json({ 
        message: 'An account with this email already exists',
        code: 'USER_EXISTS'
      });
    }
    
    res.status(500).json({ 
      message: 'Unable to create account. Please try again.',
      code: 'REGISTRATION_ERROR'
    });
  }
});

// Login
router.post('/login', sanitizeInput, validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user (case-insensitive email)
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') }
    });

    if (!user) {
      // Use same error message to prevent email enumeration
      return res.status(401).json({ 
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Log failed login attempt
      console.log(`Failed login attempt for email: ${email} at ${new Date().toISOString()}`);
      
      return res.status(401).json({ 
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Log successful login
    console.log(`User logged in: ${user.email} at ${new Date().toISOString()}`);

    res.json({
      message: 'Login successful',
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Unable to process login. Please try again.',
      code: 'LOGIN_ERROR'
    });
  }
});

// Google OAuth login
router.post('/google', sanitizeInput, validateGoogleAuth, async (req, res) => {
  try {
    const { credential } = req.body;

    // Verify the Google token
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture, email_verified } = payload;

    // Ensure email is verified by Google
    if (!email_verified) {
      return res.status(400).json({ 
        message: 'Google account email is not verified',
        code: 'EMAIL_NOT_VERIFIED'
      });
    }

    // Check if user exists (case-insensitive)
    let user = await User.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') }
    });

    if (!user) {
      // Create new user with Google account
      user = new User({
        email: email.toLowerCase(),
        name: name.trim(),
        googleId,
        picture,
        password: await bcrypt.hash(`google-oauth-${googleId}-${Date.now()}`, 12), // Secure random password
        emailVerified: true
      });
      await user.save();
      
      console.log(`New Google user registered: ${user.email} at ${new Date().toISOString()}`);
    } else {
      // Link Google account to existing user or update info
      if (!user.googleId) {
        user.googleId = googleId;
      }
      if (picture && picture !== user.picture) {
        user.picture = picture;
      }
      user.emailVerified = true;
      user.lastLogin = new Date();
      await user.save();
      
      console.log(`Google user logged in: ${user.email} at ${new Date().toISOString()}`);
    }

    // Generate JWT token
    const token = generateToken(user._id);

    res.json({
      message: 'Google authentication successful',
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('Google OAuth error:', error);
    
    if (error.message.includes('Token used too early') || error.message.includes('Token used too late')) {
      return res.status(400).json({ 
        message: 'Google token has expired or is not yet valid',
        code: 'INVALID_TOKEN_TIME'
      });
    }
    
    res.status(500).json({ 
      message: 'Google authentication failed. Please try again.',
      code: 'GOOGLE_AUTH_ERROR'
    });
  }
});

// Get current user profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    res.json({
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      message: 'Unable to fetch user profile',
      code: 'PROFILE_ERROR'
    });
  }
});

// Logout (invalidate token on client side)
router.post('/logout', auth, async (req, res) => {
  try {
    // In a more advanced setup, you might maintain a blacklist of tokens
    // For now, we'll just confirm the logout
    console.log(`User logged out: ${req.user.email} at ${new Date().toISOString()}`);
    
    res.json({
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      message: 'Logout failed',
      code: 'LOGOUT_ERROR'
    });
  }
});

module.exports = router;