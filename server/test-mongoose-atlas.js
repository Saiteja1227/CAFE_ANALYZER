const mongoose = require('mongoose');
require('dotenv').config();

async function testMongooseAtlas() {
  try {
    console.log('🔗 Testing Mongoose connection to Atlas...');
    
    const uri = process.env.MONGODB_URI;
    console.log('🌐 Connection URI:', uri.replace(/:[^:@]*@/, ':****@')); // Hide password
    
    // Connect using Mongoose (same as your app)
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 30000,
    });
    
    console.log('✅ Mongoose connected to Atlas successfully!');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`🌐 Host: ${mongoose.connection.host}`);
    console.log(`🔗 Connection state: ${mongoose.connection.readyState}`);
    
    // Test a simple operation
    const testSchema = new mongoose.Schema({
      message: String,
      timestamp: { type: Date, default: Date.now },
      cluster: String
    });
    
    const TestModel = mongoose.model('ConnectionTest', testSchema);
    
    // Create test document
    const testDoc = new TestModel({
      message: 'Atlas connection successful via Mongoose!',
      cluster: 'Cluster89379'
    });
    
    const saved = await testDoc.save();
    console.log(`✅ Test document created: ${saved._id}`);
    
    // Clean up
    await TestModel.deleteOne({ _id: saved._id });
    console.log('🧹 Test document cleaned up');
    
    console.log('🎉 MongoDB Atlas connection test PASSED!');
    return true;
    
  } catch (error) {
    console.error('❌ Mongoose Atlas connection failed:', error.message);
    
    if (error.message.includes('authentication failed')) {
      console.error('\n💡 Authentication Solutions:');
      console.error('   1. Go to MongoDB Atlas Dashboard');
      console.error('   2. Click "Database Access"');
      console.error('   3. Make sure user "saiteja" exists');
      console.error('   4. Verify password is "saiteja1227"');
      console.error('   5. Check user has "Read and write to any database" permissions');
    } else if (error.message.includes('network') || error.message.includes('timeout')) {
      console.error('\n💡 Network Solutions:');
      console.error('   1. Go to MongoDB Atlas Dashboard');
      console.error('   2. Click "Network Access"');
      console.error('   3. Click "Add IP Address"');
      console.error('   4. Click "Allow Access from Anywhere" (for testing)');
      console.error('   5. Wait 2-3 minutes for changes to take effect');
    }
    
    return false;
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Mongoose connection closed');
  }
}

testMongooseAtlas().then(success => {
  process.exit(success ? 0 : 1);
});