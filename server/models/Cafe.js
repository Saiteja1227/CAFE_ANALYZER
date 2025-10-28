const mongoose = require('mongoose');

const cafeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number]
    }
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  review_count: {
    type: Number,
    default: 0
  },
  price_range: {
    type: String,
    enum: ['$', '$$', '$$$', '$$$$'],
    required: true
  },
  is_open: {
    type: Boolean,
    default: true
  },
  image_url: {
    type: String,
    default: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop&crop=center'
  },
  atmosphere: [{
    type: String,
    enum: ['quiet', 'lively', 'cozy', 'modern', 'trendy', 'rustic', 'minimalist']
  }],
  amenities: [{
    type: String,
    enum: [
      'wifi', 
      'parking', 
      'outdoor-seating', 
      'pet-friendly', 
      'wheelchair-accessible',
      'power-outlets',
      'meeting-rooms',
      'study-areas',
      'live-music',
      'event-space'
    ]
  }],
  specialties: [{
    type: String
  }],
  wifi_speed: {
    type: String,
    enum: ['No WiFi', 'Slow', 'Good', 'Fast', 'Excellent'],
    default: 'Good'
  },
  crowd_level: {
    type: String,
    enum: ['Empty', 'Quiet', 'Medium', 'Busy', 'Packed'],
    default: 'Medium'
  },
  phone: String,
  website: String,
  opening_hours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Create geospatial index
cafeSchema.index({ location: '2dsphere' });

// Pre-save middleware to set coordinates from latitude/longitude
cafeSchema.pre('save', function(next) {
  if (this.latitude !== undefined && this.longitude !== undefined) {
    this.location = {
      type: 'Point',
      coordinates: [this.longitude, this.latitude]
    };
  }
  next();
});

// Also handle insertMany operations
cafeSchema.pre('insertMany', function(next, docs) {
  if (Array.isArray(docs)) {
    docs.forEach(doc => {
      if (doc.latitude !== undefined && doc.longitude !== undefined) {
        doc.location = {
          type: 'Point',
          coordinates: [doc.longitude, doc.latitude]
        };
      }
    });
  }
  next();
});

module.exports = mongoose.model('Cafe', cafeSchema);