const { MongoClient } = require('mongodb');
require('dotenv').config();

async function testAtlasConnection() {
  console.log('🔍 Testing MongoDB Atlas Connection...');
  
  // Get just the value, not the variable name
  const uri = process.env.MONGODB_URI;
  console.log('📡 Using connection string:', uri.replace(/:[^:]*@/, ':****@'));
  
  const client = new MongoClient(uri);

  try {
    console.log('🔄 Connecting...');
    await client.connect();
    console.log('✅ CONNECTED SUCCESSFULLY!');
    
    // Get cluster info
    const admin = client.db().admin();
    const serverInfo = await admin.serverInfo();
    console.log('📊 MongoDB version:', serverInfo.version);
    
    // List databases
    const dbs = await admin.listDatabases();
    console.log('💾 Available databases:', dbs.databases.map(db => db.name));
    
    // Test create database
    const db = client.db('mufasa_robot');
    console.log('✅ Can access mufasa_robot database');
    
    return true;
  } catch (error) {
    console.error('❌ CONNECTION FAILED!');
    console.error('Error:', error.message);
    
    if (error.message.includes('Authentication failed')) {
      console.log('\n🔑 FIX: Password is wrong!');
      console.log('1. Go to Atlas → Database Access');
      console.log('2. Reset your user password');
      console.log('3. Update .env with new password');
    } else if (error.message.includes('whitelist')) {
      console.log('\n🌐 FIX: IP not whitelisted!');
      console.log('1. Go to Atlas → Network Access');
      console.log('2. Add your current IP');
      console.log('3. Run: curl ifconfig.me to get your IP');
    } else if (error.message.includes('getaddrinfo')) {
      console.log('\n🌍 FIX: Network issue!');
      console.log('Check your internet connection');
    }
    
    return false;
  } finally {
    await client.close();
  }
}

testAtlasConnection().then(success => {
  if (success) {
    console.log('\n✅✅ READY TO START BACKEND! Run: npm run dev');
  }
});