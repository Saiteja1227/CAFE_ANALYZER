const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Cafe = require('../models/Cafe');
require('dotenv').config();

// Sample data for MongoDB Atlas
const sampleCafes = [
  {
    name: "The Coffee Corner",
    description: "A cozy neighborhood cafe with excellent espresso and homemade pastries. Perfect for morning coffee and casual meetings.",
    address: "123 Main St, Downtown, San Francisco, CA",
    location: {
      type: "Point",
      coordinates: [-122.4194, 37.7749] // [longitude, latitude] - San Francisco
    },
    priceRange: "$$",
    atmosphere: "cozy",
    amenities: ["wifi", "outdoor-seating", "power-outlets"],
    hours: {
      monday: { open: "07:00", close: "19:00" },
      tuesday: { open: "07:00", close: "19:00" },
      wednesday: { open: "07:00", close: "19:00" },
      thursday: { open: "07:00", close: "19:00" },
      friday: { open: "07:00", close: "20:00" },
      saturday: { open: "08:00", close: "20:00" },
      sunday: { open: "08:00", close: "18:00" }
    },
    images: ["https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800"]
  },
  {
    name: "Modern Brew",
    description: "Contemporary cafe with specialty coffee and modern workspace. Ideal for remote work and business meetings.",
    address: "456 Tech Ave, Silicon Valley, CA",
    location: {
      type: "Point",
      coordinates: [-122.0822, 37.4221] // Palo Alto
    },
    priceRange: "$$$",
    atmosphere: "modern",
    amenities: ["wifi", "parking", "wheelchair-accessible", "meeting-rooms"],
    hours: {
      monday: { open: "06:00", close: "22:00" },
      tuesday: { open: "06:00", close: "22:00" },
      wednesday: { open: "06:00", close: "22:00" },
      thursday: { open: "06:00", close: "22:00" },
      friday: { open: "06:00", close: "23:00" },
      saturday: { open: "07:00", close: "23:00" },
      sunday: { open: "07:00", close: "21:00" }
    },
    images: ["https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800"]
  },
  {
    name: "Quiet Reads Cafe",
    description: "Perfect spot for reading and studying with great coffee and quiet atmosphere. Student-friendly pricing.",
    address: "789 Library Lane, University District, Berkeley, CA",
    location: {
      type: "Point",
      coordinates: [-122.2585, 37.8716] // Berkeley
    },
    priceRange: "$",
    atmosphere: "quiet",
    amenities: ["wifi", "wheelchair-accessible", "study-areas", "power-outlets"],
    hours: {
      monday: { open: "08:00", close: "20:00" },
      tuesday: { open: "08:00", close: "20:00" },
      wednesday: { open: "08:00", close: "20:00" },
      thursday: { open: "08:00", close: "20:00" },
      friday: { open: "08:00", close: "18:00" },
      saturday: { open: "09:00", close: "18:00" },
      sunday: { open: "09:00", close: "17:00" }
    },
    images: ["https://images.unsplash.com/photo-1481833761820-0509d3217039?w=800"]
  },
  {
    name: "Social Hub Cafe",
    description: "Vibrant social space with live music and community events. Great for meetups and social gatherings.",
    address: "321 Community Blvd, Oakland, CA",
    location: {
      type: "Point",
      coordinates: [-122.2711, 37.8044] // Oakland
    },
    priceRange: "$$",
    atmosphere: "lively",
    amenities: ["wifi", "outdoor-seating", "live-music", "event-space"],
    hours: {
      monday: { open: "07:00", close: "21:00" },
      tuesday: { open: "07:00", close: "21:00" },
      wednesday: { open: "07:00", close: "21:00" },
      thursday: { open: "07:00", close: "22:00" },
      friday: { open: "07:00", close: "23:00" },
      saturday: { open: "08:00", close: "23:00" },
      sunday: { open: "08:00", close: "20:00" }
    },
    images: ["https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=800"]
  },
  {
    name: "Executive Lounge",
    description: "Premium business cafe with private meeting rooms and high-end amenities. Perfect for professional meetings.",
    address: "555 Business Center Dr, Financial District, San Francisco, CA",
    location: {
      type: "Point",
      coordinates: [-122.3988, 37.7912] // Financial District
    },
    priceRange: "$$$",
    atmosphere: "modern",
    amenities: ["wifi", "parking", "meeting-rooms", "concierge", "valet"],
    hours: {
      monday: { open: "06:00", close: "20:00" },
      tuesday: { open: "06:00", close: "20:00" },
      wednesday: { open: "06:00", close: "20:00" },
      thursday: { open: "06:00", close: "20:00" },
      friday: { open: "06:00", close: "19:00" },
      saturday: { open: "08:00", close: "17:00" },
      sunday: { open: "Closed", close: "Closed" }
    },
    images: ["https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800"]
  }
];

const sampleUsers = [
  {
    name: "Demo User",
    email: "demo@cafeanalyzer.com",
    password: "demo123456"
  },
  {
    name: "Coffee Lover",
    email: "coffee@example.com", 
    password: "coffee123"
  }
];

async function setupAtlasDatabase() {
  try {
    console.log('🚀 Setting up MongoDB Atlas database...');
    
    // Connect to MongoDB Atlas
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI || mongoURI.includes('your-username')) {
      throw new Error('Please update MONGODB_URI in .env file with your actual Atlas connection string');
    }

    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB Atlas');

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Cafe.deleteMany({});

    // Create sample users
    console.log('👥 Creating sample users...');
    const users = [];
    for (const userData of sampleUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = new User({
        ...userData,
        password: hashedPassword,
        preferences: {
          budget: 'mid-range',
          atmosphere: 'cozy'
        }
      });
      await user.save();
      users.push(user);
      console.log(`   ✓ Created user: ${user.email}`);
    }

    // Create sample cafes
    console.log('☕ Creating sample cafes...');
    const cafes = [];
    for (const cafeData of sampleCafes) {
      const cafe = new Cafe(cafeData);
      await cafe.save();
      cafes.push(cafe);
      console.log(`   ✓ Created cafe: ${cafe.name}`);
    }

    // Add sample reviews
    console.log('⭐ Adding sample reviews...');
    const demoUser = users[0];
    
    // Add review to first cafe
    cafes[0].reviews.push({
      user: demoUser._id,
      rating: 5,
      comment: "Amazing coffee and perfect atmosphere for work! The WiFi is fast and the staff is friendly."
    });
    cafes[0].rating = 5;
    await cafes[0].save();

    // Add review to second cafe
    cafes[1].reviews.push({
      user: demoUser._id,
      rating: 4,
      comment: "Great modern space with excellent facilities. A bit pricey but worth it for business meetings."
    });
    cafes[1].rating = 4;
    await cafes[1].save();

    // Add favorites
    demoUser.favorites.push(cafes[0]._id, cafes[2]._id);
    await demoUser.save();

    console.log('🎉 MongoDB Atlas setup completed successfully!');
    console.log('\n📊 Database Summary:');
    console.log(`   • Users created: ${users.length}`);
    console.log(`   • Cafes created: ${cafes.length}`);
    console.log(`   • Reviews added: 2`);
    console.log(`   • Database: ${mongoose.connection.name}`);
    console.log(`   • Host: ${mongoose.connection.host}`);
    
    console.log('\n🔑 Test Login Credentials:');
    console.log('   Email: demo@cafeanalyzer.com');
    console.log('   Password: demo123456');
    
    console.log('\n🌐 Your app is now connected to MongoDB Atlas!');
    console.log('   You can access your data from anywhere in the world.');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    
    if (error.message.includes('authentication failed')) {
      console.error('\n💡 Authentication Tips:');
      console.error('   1. Check your MongoDB Atlas username and password');
      console.error('   2. Make sure the user has read/write permissions');
      console.error('   3. Verify the database name in your connection string');
    } else if (error.message.includes('network')) {
      console.error('\n💡 Network Tips:');
      console.error('   1. Check your internet connection');
      console.error('   2. Verify MongoDB Atlas network access settings');
      console.error('   3. Add your IP address to the whitelist');
    }
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
}

// Run setup
setupAtlasDatabase();