const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    maxlength: 128
  },
  phone: {
    type: String,
    trim: true,
    maxlength: 20
  },
  googleId: {
    type: String,
    sparse: true,
    index: true
  },
  picture: {
    type: String,
    maxlength: 500
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  lastLogin: {
    type: Date
  },
  accountStatus: {
    type: String,
    enum: ['active', 'suspended', 'deleted'],
    default: 'active'
  },
  favorites: [{
    cafeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cafe'
    },
    cafeName: String,
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  searchHistory: [{
    query: String,
    location: String,
    filters: {
      atmosphere: String,
      priceRange: String,
      amenities: [String]
    },
    searchedAt: {
      type: Date,
      default: Date.now
    }
  }],
  preferences: {
    budget: {
      type: String,
      enum: ['budget', 'mid-range', 'premium'],
      default: 'mid-range'
    },
    atmosphere: {
      type: String,
      enum: ['quiet', 'lively', 'cozy', 'modern'],
      default: 'cozy'
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);