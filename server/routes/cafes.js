const express = require('express');
const Cafe = require('../models/Cafe');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get all cafes with filters
router.get('/', async (req, res) => {
  try {
    const { 
      search, 
      location, 
      atmosphere, 
      priceRange, 
      latitude, 
      longitude, 
      maxDistance = 50000 // 50km default
    } = req.query;
    
    let query = {};
    let sort = { rating: -1 }; // Default sort by rating
    
    // Text search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Location filter
    if (location) {
      query.address = { $regex: location, $options: 'i' };
    }
    
    // Atmosphere filter
    if (atmosphere) {
      const atmospheres = atmosphere.split(',');
      query.atmosphere = { $in: atmospheres };
    }
    
    // Price range filter
    if (priceRange) {
      query.price_range = priceRange;
    }
    
    // Geolocation filter
    if (latitude && longitude) {
      query.latitude = { $exists: true };
      query.longitude = { $exists: true };
      
      // If we have user location, we'll sort by distance after fetching
      sort = {}; // Remove default sort, we'll sort by distance
    }

    console.log('Cafe query:', query);
    const cafes = await Cafe.find(query);
    
    // Calculate distances if user location is provided
    if (latitude && longitude && cafes.length > 0) {
      const userLat = parseFloat(latitude);
      const userLng = parseFloat(longitude);
      const maxDist = parseFloat(maxDistance);
      
      const cafesWithDistance = cafes.map(cafe => {
        const distance = calculateDistance(
          userLat, 
          userLng, 
          cafe.latitude, 
          cafe.longitude
        );
        
        return {
          ...cafe.toObject(),
          distance: distance
        };
      })
      .filter(cafe => cafe.distance <= maxDist / 1000) // Convert meters to km
      .sort((a, b) => a.distance - b.distance);
      
      res.json(cafesWithDistance);
    } else {
      res.json(cafes);
    }
  } catch (error) {
    console.error('Error fetching cafes:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Helper function to calculate distance between two points
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
}

function deg2rad(deg) {
  return deg * (Math.PI/180);
}

// Get cafe by ID
router.get('/:id', async (req, res) => {
  try {
    const cafe = await Cafe.findById(req.params.id);
    if (!cafe) {
      return res.status(404).json({ message: 'Cafe not found' });
    }
    res.json(cafe);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new cafe (protected route)
router.post('/', auth, async (req, res) => {
  try {
    const cafe = new Cafe(req.body);
    await cafe.save();
    res.status(201).json(cafe);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;