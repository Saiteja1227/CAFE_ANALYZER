const { MongoClient, ServerApiVersion } = require('mongodb');

async function testAtlasConnection(username, password) {
  const uri = `mongodb+srv://${username}:${password}@cluster89379.y6kqtmj.mongodb.net/cafe-finder?retryWrites=true&w=majority&appName=Cluster89379&ssl=true&authSource=admin`;
  
  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    connectTimeoutMS: 30000,
    socketTimeoutMS: 30000,
    maxPoolSize: 10,
    retryWrites: true,
    w: 'majority'
  });

  try {
    console.log('🔗 Connecting to MongoDB Atlas Cluster89379...');
    console.log(`👤 Username: ${username}`);
    
    // Connect the client to the server
    await client.connect();
    
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Successfully connected to MongoDB Atlas!");
    
    // Test database operations
    const db = client.db("cafe-finder");
    const collections = await db.listCollections().toArray();
    console.log(`📊 Database: cafe-finder`);
    console.log(`📁 Collections found: ${collections.length}`);
    
    if (collections.length > 0) {
      console.log('   Collections:', collections.map(c => c.name).join(', '));
    }
    
    // Test write operation
    const testCollection = db.collection('connection-test');
    const testDoc = { 
      message: 'Atlas connection successful!', 
      timestamp: new Date(),
      cluster: 'Cluster89379',
      user: username
    };
    
    const result = await testCollection.insertOne(testDoc);
    console.log(`✅ Test write successful! Document ID: ${result.insertedId}`);
    
    // Clean up test document
    await testCollection.deleteOne({ _id: result.insertedId });
    console.log('🧹 Test document cleaned up');
    
    console.log('🎉 MongoDB Atlas connection test PASSED!');
    return true;
    
  } catch (error) {
    console.error('❌ Atlas connection failed:', error.message);
    
    if (error.message.includes('authentication failed')) {
      console.error('💡 Authentication failed - check your username and password in Atlas');
      console.error('💡 Make sure the user "saiteja" exists in Database Access');
      console.error('💡 Verify the password is correct');
    } else if (error.message.includes('network')) {
      console.error('💡 Network error - check Atlas network access settings');
      console.error('💡 Make sure your IP is whitelisted in Network Access');
    } else if (error.message.includes('ENOTFOUND')) {
      console.error('💡 DNS resolution failed - check the cluster hostname');
    }
    
    return false;
  } finally {
    await client.close();
    console.log('🔌 Connection closed');
  }
}

// Get credentials from command line
const args = process.argv.slice(2);
if (args.length >= 2) {
  const [username, password] = args;
  testAtlasConnection(username, password).then(success => {
    process.exit(success ? 0 : 1);
  });
} else {
  console.log('📋 Usage: node test-atlas-connection.js <username> <password>');
  console.log('📋 Example: node test-atlas-connection.js saiteja mypassword123');
  process.exit(1);
}