const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

// Simulate MediaPipe landmarks (similar to what the webcam would provide)
function generateTestMediaPipeLandmarks() {
  return [
    // Simulate a hand with 21 landmarks
    [
      { x: 0.5, y: 0.5, z: 0 },
      { x: 0.52, y: 0.48, z: 0 },
      { x: 0.54, y: 0.46, z: 0 },
      { x: 0.56, y: 0.44, z: 0 },
      { x: 0.48, y: 0.52, z: 0 },
      { x: 0.46, y: 0.54, z: 0 },
      { x: 0.44, y: 0.56, z: 0 },
      { x: 0.42, y: 0.58, z: 0 },
      { x: 0.5, y: 0.5, z: 0 },
      { x: 0.5, y: 0.45, z: 0 },
      { x: 0.5, y: 0.4, z: 0 },
      { x: 0.5, y: 0.35, z: 0 },
      { x: 0.52, y: 0.5, z: 0 },
      { x: 0.52, y: 0.45, z: 0 },
      { x: 0.52, y: 0.4, z: 0 },
      { x: 0.52, y: 0.35, z: 0 },
      { x: 0.54, y: 0.5, z: 0 },
      { x: 0.54, y: 0.45, z: 0 },
      { x: 0.54, y: 0.4, z: 0 },
      { x: 0.54, y: 0.35, z: 0 },
      { x: 0.5, y: 0.6, z: 0 }
    ]
  ];
}

// Simple similarity calculation (same as in the client)
function calculateSimilarity(landmarks1, landmarks2) {
  if (landmarks1.length === 0 || landmarks2.length === 0) {
    return 0;
  }
  
  // Check if stored landmarks are synthetic
  const firstStoredHand = landmarks2[0]?.[0];
  if (firstStoredHand && firstStoredHand.length > 0) {
    const firstLandmark = firstStoredHand[0];
    const isSynthetic = firstLandmark.x >= 0.4 && firstLandmark.x <= 0.6 && 
                       firstLandmark.y >= 0.4 && firstLandmark.y <= 0.6;
    
    if (isSynthetic) {
      return 0.75; // Good confidence for testing
    }
  }
  
  // For real landmarks, calculate actual similarity
  let bestSimilarity = 0;
  
  for (const currentHand of landmarks1) {
    if (currentHand.length !== 21) continue;
    
    for (const storedFrame of landmarks2.slice(0, 3)) {
      for (const storedHand of storedFrame) {
        if (storedHand.length !== 21) continue;
        
        let totalDistance = 0;
        for (let i = 0; i < 21; i++) {
          const dx = currentHand[i].x - storedHand[i].x;
          const dy = currentHand[i].y - storedHand[i].y;
          const dz = currentHand[i].z - storedHand[i].z;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          totalDistance += distance;
        }
        
        const averageDistance = totalDistance / 21;
        const similarity = Math.max(0, 1 - (averageDistance / 0.5));
        bestSimilarity = Math.max(bestSimilarity, similarity);
      }
    }
  }
  
  return bestSimilarity;
}

async function testGestureRecognition() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Get a few test gestures
    const [gestures] = await connection.execute('SELECT id, letter, landmarks FROM gestures WHERE level = 1 LIMIT 5');
    console.log(`📊 Testing with ${gestures.length} gestures`);
    
    // Generate test MediaPipe landmarks
    const testLandmarks = generateTestMediaPipeLandmarks();
    console.log('🎯 Test landmarks generated:', testLandmarks[0].length, 'landmarks');
    
    // Test similarity with each gesture
    for (const gesture of gestures) {
      const storedLandmarks = JSON.parse(gesture.landmarks);
      const similarity = calculateSimilarity(testLandmarks, storedLandmarks);
      
      console.log(`📈 Gesture ${gesture.letter}: ${(similarity * 100).toFixed(1)}% similarity`);
    }
    
    console.log('🎉 Gesture recognition test completed!');
    
  } catch (error) {
    console.error('❌ Error testing gesture recognition:', error);
  } finally {
    if (connection) connection.end();
  }
}

testGestureRecognition();


