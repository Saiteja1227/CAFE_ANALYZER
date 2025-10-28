const express = require('express');
const axios = require('axios');
const router = express.Router();

// Google Places API integration for MongoDB Atlas setup
router.post('/nearby-cafes', async (req, res) => {
  try {
    const { latitude, longitude, radius = 5000 } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ 
        error: 'Latitude and longitude are required' 
      });
    }

    // Get the Google Places API key from environment
    const googleApiKey = process.env.GOOGLE_PLACES_API_KEY;

    if (!googleApiKey) {
      return res.status(500).json({ 
        error: 'Google Places API key not configured. Add GOOGLE_PLACES_API_KEY to your .env file' 
      });
    }

    // Make request to Google Places API
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json`;
    const params = {
      location: `${latitude},${longitude}`,
      radius: radius,
      type: 'cafe',
      key: googleApiKey
    };

    const response = await axios.get(url, { params });
    const data = response.data;

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      throw new Error(`Google Places API error: ${data.status}`);
    }

    // Transform Google Places data to match our cafe interface
    const transformedResults = data.results?.map((place) => ({
      id: place.place_id,
      name: place.name,
      description: `${place.types?.join(', ')} in ${place.vicinity}`,
      address: place.vicinity,
      latitude: place.geometry?.location?.lat,
      longitude: place.geometry?.location?.lng,
      rating: place.rating || 0,
      review_count: place.user_ratings_total || 0,
      price_range: place.price_level ? '$'.repeat(place.price_level) : '$$',
      is_open: place.opening_hours?.open_now ?? true,
      image_url: place.photos?.[0]?.photo_reference
        ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${place.photos[0].photo_reference}&key=${googleApiKey}`
        : '/api/placeholder/400/300',
      atmosphere: ['Google Places'],
      amenities: ['WiFi'],
      specialties: ['Coffee'],
      wifi_speed: 'Good WiFi',
      crowd_level: 'Medium',
      phone: '',
      website: '',
      opening_hours: {},
      source: 'google_places',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })) || [];

    res.json({
      results: transformedResults,
      status: data.status,
      count: transformedResults.length
    });

  } catch (error) {
    console.error('Error in Google Places API:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to fetch nearby cafes'
    });
  }
});

module.exports = router;