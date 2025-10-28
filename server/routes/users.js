const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/validation');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, sanitizeInput, async (req, res) => {
  try {
    const { name, phone, preferences } = req.body;
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ 
        message: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }

    // Validate and update fields
    if (name !== undefined) {
      if (name.trim().length < 2 || name.trim().length > 50) {
        return res.status(400).json({ 
          message: 'Name must be between 2 and 50 characters',
          code: 'INVALID_NAME'
        });
      }
      user.name = name.trim();
    }

    if (phone !== undefined) {
      if (phone && phone.trim() !== '' && !/^[\+]?[1-9][\d]{0,15}$/.test(phone.trim())) {
        return res.status(400).json({ 
          message: 'Please provide a valid phone number',
          code: 'INVALID_PHONE'
        });
      }
      user.phone = phone ? phone.trim() : undefined;
    }

    if (preferences) {
      if (preferences.budget && !['budget', 'mid-range', 'premium'].includes(preferences.budget)) {
        return res.status(400).json({ 
          message: 'Invalid budget preference',
          code: 'INVALID_BUDGET'
        });
      }
      if (preferences.atmosphere && !['quiet', 'lively', 'cozy', 'modern'].includes(preferences.atmosphere)) {
        return res.status(400).json({ 
          message: 'Invalid atmosphere preference',
          code: 'INVALID_ATMOSPHERE'
        });
      }
      user.preferences = { ...user.preferences, ...preferences };
    }

    await user.save();
    
    const updatedUser = await User.findById(req.userId).select('-password');
    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ 
      message: 'Unable to update profile',
      code: 'PROFILE_UPDATE_ERROR'
    });
  }
});

// Add/Remove cafe from favorites
router.post('/favorites', auth, async (req, res) => {
  try {
    const { cafeId, cafeName, action } = req.body;
    const user = await User.findById(req.userId);

    if (action === 'add') {
      // Check if already in favorites
      const existingFavorite = user.favorites.find(fav => fav.cafeId.toString() === cafeId);
      if (!existingFavorite) {
        user.favorites.push({
          cafeId,
          cafeName,
          addedAt: new Date()
        });
      }
    } else if (action === 'remove') {
      user.favorites = user.favorites.filter(fav => fav.cafeId.toString() !== cafeId);
    }

    await user.save();
    res.json(user.favorites);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add search to history
router.post('/search-history', auth, async (req, res) => {
  try {
    const { query, location, filters } = req.body;
    const user = await User.findById(req.userId);

    // Add to search history (limit to last 50 searches)
    user.searchHistory.unshift({
      query,
      location,
      filters,
      searchedAt: new Date()
    });

    // Keep only last 50 searches
    if (user.searchHistory.length > 50) {
      user.searchHistory = user.searchHistory.slice(0, 50);
    }

    await user.save();
    res.json({ message: 'Search added to history' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user favorites
router.get('/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('favorites');
    res.json(user.favorites);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user search history
router.get('/search-history', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('searchHistory');
    res.json(user.searchHistory);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;