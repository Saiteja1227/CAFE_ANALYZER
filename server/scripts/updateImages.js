const mongoose = require('mongoose');
const Cafe = require('../models/Cafe');
require('dotenv').config();

async function updatePlaceholderImages() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    // Find cafes with placeholder images
    const cafesWithPlaceholders = await Cafe.find({
      image_url: { $regex: /placeholder|api\/placeholder/ }
    });

    console.log(`Found ${cafesWithPlaceholders.length} cafes with placeholder images`);

    // Update each cafe with a new image
    const fallbackImages = [
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop&crop=center",
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=300&fit=crop&crop=center",
      "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=400&h=300&fit=crop&crop=center",
      "https://images.unsplash.com/photo-1559496417-e7f25cb247cd?w=400&h=300&fit=crop&crop=center",
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=400&h=300&fit=crop&crop=center"
    ];

    for (let i = 0; i < cafesWithPlaceholders.length; i++) {
      const cafe = cafesWithPlaceholders[i];
      const newImageUrl = fallbackImages[i % fallbackImages.length];
      
      await Cafe.findByIdAndUpdate(cafe._id, {
        image_url: newImageUrl
      });
      
      console.log(`Updated ${cafe.name} with new image`);
    }

    console.log('✅ All placeholder images updated successfully!');
  } catch (error) {
    console.error('❌ Error updating images:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the script
updatePlaceholderImages();