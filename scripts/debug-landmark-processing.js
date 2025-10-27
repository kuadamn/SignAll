// Simulate the landmark processing that happens in AdminGestureManager
const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'signall_db',
};

// Simulate the normalizeToConsistentSystem function
const isNormalized = (landmarks) => {
  if (landmarks.length === 0) return true;
  
  for (const landmark of landmarks) {
    if (landmark.x < 0 || landmark.x > 1 || landmark.y < 0 || landmark.y > 1 || landmark.z < 0 || landmark.z > 1) {
      return false;
    }
  }
  return true;
};

const normalizeToConsistentSystem = (landmarks) => {
  if (landmarks.length === 0) return landmarks;
  
  // If already normalized, return as-is
  if (isNormalized(landmarks)) {
    console.log('Landmarks already normalized, skipping normalization');
    return landmarks;
  }
  
  console.log('Normalizing landmarks...');
  return landmarks; // Simplified for testing
};

async function debugLandmarkProcessing() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');

    // Get a gesture from the database
    const [result] = await connection.execute(
      'SELECT id, letter, landmarks FROM gestures WHERE letter = ? LIMIT 1',
      ['A']
    );

    if (result.length > 0) {
      const gesture = result[0];
      const landmarks = JSON.parse(gesture.landmarks);
      
      console.log('📋 Original landmarks from database:');
      console.log('  - Total frames:', landmarks.length);
      console.log('  - Hands per frame:', landmarks[0]?.length);
      console.log('  - Landmarks per hand:', landmarks[0]?.[0]?.length);
      
      // Simulate the processing that happens in AdminGestureManager
      console.log('\n🔄 Simulating AdminGestureManager processing:');
      
      // This is what happens in the AdminGestureManager
      const sampleSize = Math.min(5, landmarks.length);
      const step = Math.max(1, Math.floor(landmarks.length / sampleSize));
      const sampledFrames = [];
      
      for (let i = 0; i < landmarks.length; i += step) {
        // This is the problematic line - it's calling normalizeToConsistentSystem on each hand
        const normalizedFrame = landmarks[i].map(hand => 
          normalizeToConsistentSystem(hand)
        );
        sampledFrames.push(normalizedFrame);
        if (sampledFrames.length >= sampleSize) break;
      }
      
      console.log('  - Sampled frames:', sampledFrames.length);
      console.log('  - Hands per sampled frame:', sampledFrames[0]?.length);
      console.log('  - Landmarks per hand in sampled frame:', sampledFrames[0]?.[0]?.length);
      console.log('  - First few landmarks:', sampledFrames[0]?.[0]?.slice(0, 3));
      
      // Check if the issue is in the normalization
      console.log('\n🔍 Checking normalization:');
      const firstHand = landmarks[0][0];
      console.log('  - First hand landmarks count:', firstHand.length);
      console.log('  - Is first hand normalized?', isNormalized(firstHand));
      console.log('  - First few landmarks:', firstHand.slice(0, 3));
      
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) connection.end();
  }
}

debugLandmarkProcessing();


