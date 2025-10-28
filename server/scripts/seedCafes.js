const mongoose = require('mongoose');
const Cafe = require('../models/Cafe');
require('dotenv').config();

const sampleCafes = [
  {
    name: "The Coffee Corner",
    description: "A cozy neighborhood cafe with excellent espresso and homemade pastries",
    address: "123 Main St, Downtown",
    latitude: 40.7128,
    longitude: -74.0060,
    location: {
      type: 'Point',
      coordinates: [-74.0060, 40.7128]
    },
    rating: 4.5,
    review_count: 127,
    price_range: "$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["cozy", "quiet"],
    amenities: ["wifi", "power-outlets", "outdoor-seating"],
    specialties: ["Espresso", "Croissants", "Local Roasts"],
    wifi_speed: "Fast",
    crowd_level: "Medium",
    phone: "(555) 123-4567",
    website: "https://coffecorner.com",
    opening_hours: {
      monday: { open: "07:00", close: "19:00" },
      tuesday: { open: "07:00", close: "19:00" },
      wednesday: { open: "07:00", close: "19:00" },
      thursday: { open: "07:00", close: "19:00" },
      friday: { open: "07:00", close: "20:00" },
      saturday: { open: "08:00", close: "20:00" },
      sunday: { open: "08:00", close: "18:00" }
    }
  },
  {
    name: "Urban Grind",
    description: "Modern cafe with specialty coffee and a vibrant atmosphere",
    address: "456 Broadway Ave, Midtown",
    latitude: 40.7589,
    longitude: -73.9851,
    location: {
      type: 'Point',
      coordinates: [-73.9851, 40.7589]
    },
    rating: 4.2,
    review_count: 89,
    price_range: "$$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["modern", "lively"],
    amenities: ["wifi", "meeting-rooms", "live-music"],
    specialties: ["Single Origin", "Cold Brew", "Artisan Sandwiches"],
    wifi_speed: "Excellent",
    crowd_level: "Busy",
    phone: "(555) 987-6543",
    website: "https://urbangrind.com",
    opening_hours: {
      monday: { open: "06:30", close: "21:00" },
      tuesday: { open: "06:30", close: "21:00" },
      wednesday: { open: "06:30", close: "21:00" },
      thursday: { open: "06:30", close: "21:00" },
      friday: { open: "06:30", close: "22:00" },
      saturday: { open: "07:00", close: "22:00" },
      sunday: { open: "07:00", close: "20:00" }
    }
  },
  {
    name: "Rustic Roasters",
    description: "Charming rustic cafe with farm-to-table approach and organic coffee",
    address: "789 Oak Street, Old Town",
    latitude: 40.7505,
    longitude: -73.9934,
    location: {
      type: 'Point',
      coordinates: [-73.9934, 40.7505]
    },
    rating: 4.7,
    review_count: 203,
    price_range: "$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["rustic", "cozy"],
    amenities: ["wifi", "outdoor-seating", "pet-friendly", "parking"],
    specialties: ["Organic Coffee", "Fresh Pastries", "Breakfast Bowls"],
    wifi_speed: "Good",
    crowd_level: "Quiet",
    phone: "(555) 456-7890",
    website: "https://rusticroasters.com",
    opening_hours: {
      monday: { open: "07:00", close: "18:00" },
      tuesday: { open: "07:00", close: "18:00" },
      wednesday: { open: "07:00", close: "18:00" },
      thursday: { open: "07:00", close: "18:00" },
      friday: { open: "07:00", close: "19:00" },
      saturday: { open: "08:00", close: "19:00" },
      sunday: { open: "08:00", close: "17:00" }
    }
  },
  {
    name: "Minimalist Brew",
    description: "Clean, minimalist space focusing on precision brewing and quality beans",
    address: "321 Pine Ave, Arts District",
    latitude: 40.7282,
    longitude: -74.0776,
    location: {
      type: 'Point',
      coordinates: [-74.0776, 40.7282]
    },
    rating: 4.4,
    review_count: 156,
    price_range: "$$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1559496417-e7f25cb247cd?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["minimalist", "quiet"],
    amenities: ["wifi", "power-outlets", "study-areas"],
    specialties: ["Pour Over", "Chemex", "Single Origin"],
    wifi_speed: "Fast",
    crowd_level: "Quiet",
    phone: "(555) 234-5678",
    website: "https://minimalistbrew.com",
    opening_hours: {
      monday: { open: "07:30", close: "17:00" },
      tuesday: { open: "07:30", close: "17:00" },
      wednesday: { open: "07:30", close: "17:00" },
      thursday: { open: "07:30", close: "17:00" },
      friday: { open: "07:30", close: "18:00" },
      saturday: { open: "08:00", close: "18:00" },
      sunday: { open: "09:00", close: "16:00" }
    }
  },
  {
    name: "Trendy Beans",
    description: "Hip cafe with Instagram-worthy drinks and trendy atmosphere",
    address: "654 Elm Street, Fashion District",
    latitude: 40.7614,
    longitude: -73.9776,
    location: {
      type: 'Point',
      coordinates: [-73.9776, 40.7614]
    },
    rating: 4.0,
    review_count: 312,
    price_range: "$$$$",
    is_open: true,
    image_url: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=400&h=300&fit=crop&crop=center",
    atmosphere: ["trendy", "lively"],
    amenities: ["wifi", "event-space", "live-music", "outdoor-seating"],
    specialties: ["Specialty Lattes", "Matcha", "Avocado Toast"],
    wifi_speed: "Good",
    crowd_level: "Packed",
    phone: "(555) 345-6789",
    website: "https://trendybeans.com",
    opening_hours: {
      monday: { open: "06:00", close: "22:00" },
      tuesday: { open: "06:00", close: "22:00" },
      wednesday: { open: "06:00", close: "22:00" },
      thursday: { open: "06:00", close: "22:00" },
      friday: { open: "06:00", close: "23:00" },
      saturday: { open: "07:00", close: "23:00" },
      sunday: { open: "07:00", close: "21:00" }
    }
  }
];

async function seedCafes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    // Clear existing cafes
    await Cafe.deleteMany({});
    console.log('Cleared existing cafes');

    // Insert sample cafes
    const insertedCafes = await Cafe.insertMany(sampleCafes);
    console.log(`Inserted ${insertedCafes.length} sample cafes`);

    // Display inserted cafes
    insertedCafes.forEach(cafe => {
      console.log(`- ${cafe.name} (${cafe.address})`);
    });

    console.log('✅ Cafe seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding cafes:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the seeding
seedCafes();