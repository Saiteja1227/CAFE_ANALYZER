const mongoose = require('mongoose');
const Cafe = require('../models/Cafe');
require('dotenv').config();

const additionalCafes = [
  {
    name: "Artisan Coffee House",
    description: "Local artisan coffee with handcrafted drinks and fresh baked goods",
    address: "987 Market Street, Creative Quarter",
    latitude: 40.7400,
    longitude: -74.0200,
    location: {
      type: 'Point',
      coordinates: [-74.0200, 40.7400]
    },
    rating: 4.6,
    review_count: 178,
    price_range: "$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["cozy", "rustic"],
    amenities: ["wifi", "power-outlets", "outdoor-seating", "live-music"],
    specialties: ["Artisan Roasts", "Fresh Pastries", "Latte Art"],
    wifi_speed: "Fast",
    crowd_level: "Medium",
    phone: "(555) 567-8901",
    website: "https://artisancoffeehouse.com",
    opening_hours: {
      monday: { open: "06:30", close: "18:00" },
      tuesday: { open: "06:30", close: "18:00" },
      wednesday: { open: "06:30", close: "18:00" },
      thursday: { open: "06:30", close: "18:00" },
      friday: { open: "06:30", close: "19:00" },
      saturday: { open: "07:00", close: "19:00" },
      sunday: { open: "07:00", close: "17:00" }
    }
  },
  {
    name: "Rooftop Cafe",
    description: "Stunning rooftop cafe with panoramic city views and premium coffee",
    address: "555 Skyline Drive, Heights District",
    latitude: 40.7650,
    longitude: -73.9700,
    location: {
      type: 'Point',
      coordinates: [-73.9700, 40.7650]
    },
    rating: 4.8,
    review_count: 245,
    price_range: "$$$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1517705008128-361805f42e86?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["modern", "trendy"],
    amenities: ["wifi", "outdoor-seating", "event-space", "wheelchair-accessible"],
    specialties: ["Specialty Cocktails", "Gourmet Coffee", "City Views"],
    wifi_speed: "Excellent",
    crowd_level: "Busy",
    phone: "(555) 678-9012",
    website: "https://rooftopcafe.com",
    opening_hours: {
      monday: { open: "08:00", close: "22:00" },
      tuesday: { open: "08:00", close: "22:00" },
      wednesday: { open: "08:00", close: "22:00" },
      thursday: { open: "08:00", close: "23:00" },
      friday: { open: "08:00", close: "24:00" },
      saturday: { open: "09:00", close: "24:00" },
      sunday: { open: "09:00", close: "21:00" }
    }
  },
  {
    name: "Garden Cafe",
    description: "Peaceful garden setting with organic coffee and healthy food options",
    address: "222 Green Avenue, Garden District",
    latitude: 40.7300,
    longitude: -74.0100,
    location: {
      type: 'Point',
      coordinates: [-74.0100, 40.7300]
    },
    rating: 4.5,
    review_count: 167,
    price_range: "$$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["quiet", "cozy"],
    amenities: ["wifi", "outdoor-seating", "pet-friendly", "parking", "wheelchair-accessible"],
    specialties: ["Organic Coffee", "Healthy Bowls", "Garden Fresh"],
    wifi_speed: "Good",
    crowd_level: "Quiet",
    phone: "(555) 789-0123",
    website: "https://gardencafe.com",
    opening_hours: {
      monday: { open: "07:00", close: "17:00" },
      tuesday: { open: "07:00", close: "17:00" },
      wednesday: { open: "07:00", close: "17:00" },
      thursday: { open: "07:00", close: "17:00" },
      friday: { open: "07:00", close: "18:00" },
      saturday: { open: "08:00", close: "18:00" },
      sunday: { open: "08:00", close: "16:00" }
    }
  },
  {
    name: "Industrial Brew",
    description: "Industrial-style cafe in converted warehouse with craft coffee",
    address: "888 Factory Lane, Industrial District",
    latitude: 40.7200,
    longitude: -74.0300,
    location: {
      type: 'Point',
      coordinates: [-74.0300, 40.7200]
    },
    rating: 4.3,
    review_count: 134,
    price_range: "$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["modern", "lively"],
    amenities: ["wifi", "power-outlets", "meeting-rooms", "event-space"],
    specialties: ["Cold Brew", "Nitro Coffee", "Industrial Vibes"],
    wifi_speed: "Excellent",
    crowd_level: "Medium",
    phone: "(555) 890-1234",
    website: "https://industrialbrew.com",
    opening_hours: {
      monday: { open: "06:00", close: "20:00" },
      tuesday: { open: "06:00", close: "20:00" },
      wednesday: { open: "06:00", close: "20:00" },
      thursday: { open: "06:00", close: "20:00" },
      friday: { open: "06:00", close: "21:00" },
      saturday: { open: "07:00", close: "21:00" },
      sunday: { open: "07:00", close: "19:00" }
    }
  }
];

async function addMoreCafes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    // Insert additional cafes
    const insertedCafes = await Cafe.insertMany(additionalCafes);
    console.log(`Inserted ${insertedCafes.length} additional cafes`);

    // Display inserted cafes
    insertedCafes.forEach(cafe => {
      console.log(`- ${cafe.name} (${cafe.address})`);
    });

    console.log('✅ Additional cafes added successfully!');
  } catch (error) {
    console.error('❌ Error adding cafes:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the script
addMoreCafes();