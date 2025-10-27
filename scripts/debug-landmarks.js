const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

async function debugLandmarks() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Get a sample gesture to examine its landmark structure
    const [rows] = await connection.execute('SELECT id, letter, landmarks FROM gestures WHERE letter = "A" LIMIT 1');
    
    if (rows.length === 0) {
      console.log('❌ No gestures found');
      return;
    }
    
    const gesture = rows[0];
    console.log('📊 Gesture A details:');
    console.log('  - ID:', gesture.id);
    console.log('  - Letter:', gesture.letter);
    
    // Parse and examine the landmarks structure
    const landmarks = JSON.parse(gesture.landmarks);
    console.log('  - Landmarks type:', typeof landmarks);
    console.log('  - Landmarks length:', landmarks.length);
    console.log('  - First frame type:', typeof landmarks[0]);
    console.log('  - First frame length:', landmarks[0]?.length);
    console.log('  - First hand type:', typeof landmarks[0]?.[0]);
    console.log('  - First hand length:', landmarks[0]?.[0]?.length);
    console.log('  - First landmark:', landmarks[0]?.[0]?.[0]);
    
    // Show the full structure
    console.log('\n📋 Full landmark structure:');
    console.log(JSON.stringify(landmarks, null, 2));
    
  } catch (error) {
    console.error('❌ Error debugging landmarks:', error);
  } finally {
    if (connection) connection.end();
  }
}

debugLandmarks();


