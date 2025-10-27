const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

// Simulate different hand poses to test the recognition
function createTestHandPose(letter) {
  const baseHand = [
    // Wrist (landmark 0)
    { x: 0.5, y: 0.6, z: 0 },
    // Thumb (landmarks 1-4)
    { x: 0.45, y: 0.55, z: 0 },
    { x: 0.42, y: 0.52, z: 0 },
    { x: 0.4, y: 0.48, z: 0 },
    { x: 0.38, y: 0.45, z: 0 },
    // Index finger (landmarks 5-8)
    { x: 0.48, y: 0.5, z: 0 },
    { x: 0.48, y: 0.45, z: 0 },
    { x: 0.48, y: 0.4, z: 0 },
    { x: 0.48, y: 0.35, z: 0 },
    // Middle finger (landmarks 9-12)
    { x: 0.5, y: 0.5, z: 0 },
    { x: 0.5, y: 0.45, z: 0 },
    { x: 0.5, y: 0.4, z: 0 },
    { x: 0.5, y: 0.35, z: 0 },
    // Ring finger (landmarks 13-16)
    { x: 0.52, y: 0.5, z: 0 },
    { x: 0.52, y: 0.45, z: 0 },
    { x: 0.52, y: 0.4, z: 0 },
    { x: 0.52, y: 0.35, z: 0 },
    // Pinky (landmarks 17-20)
    { x: 0.54, y: 0.5, z: 0 },
    { x: 0.54, y: 0.45, z: 0 },
    { x: 0.54, y: 0.4, z: 0 },
    { x: 0.54, y: 0.35, z: 0 }
  ];

  // Create poses similar to the stored gestures
  switch (letter) {
    case 'A':
      // Fist with thumb out
      return baseHand.map((landmark, index) => {
        if (index >= 5 && index <= 20) { // All fingers closed
          return { ...landmark, y: landmark.y + 0.1 };
        }
        if (index >= 1 && index <= 4) { // Thumb extended
          return { ...landmark, x: landmark.x - 0.05 };
        }
        return landmark;
      });
      
    case 'B':
      // All fingers extended, thumb tucked
      return baseHand.map((landmark, index) => {
        if (index >= 5 && index <= 20) { // All fingers extended
          return { ...landmark, y: landmark.y - 0.1 };
        }
        if (index >= 1 && index <= 4) { // Thumb tucked
          return { ...landmark, x: landmark.x + 0.05, y: landmark.y + 0.05 };
        }
        return landmark;
      });
      
    case 'C':
      // C shape - fingers curved
      return baseHand.map((landmark, index) => {
        if (index >= 5 && index <= 20) { // Fingers curved
          return { 
            ...landmark, 
            x: landmark.x + (index % 4) * 0.02,
            y: landmark.y + 0.05 
          };
        }
        return landmark;
      });
      
    default:
      return baseHand;
  }
}

// Normalize hand landmarks relative to wrist position (landmark 0)
function normalizeHandToWrist(hand) {
  if (hand.length === 0) return hand;
  
  const wrist = hand[0];
  return hand.map(landmark => ({
    x: landmark.x - wrist.x,
    y: landmark.y - wrist.y,
    z: landmark.z - wrist.z
  }));
}

// Calculate pose similarity based on relative landmark positions
function calculatePoseSimilarity(hand1, hand2) {
  if (hand1.length !== hand2.length || hand1.length === 0) {
    return 0;
  }
  
  let totalDistance = 0;
  let validLandmarks = 0;
  
  // Calculate distances between corresponding landmarks
  for (let i = 0; i < hand1.length; i++) {
    const dx = hand1[i].x - hand2[i].x;
    const dy = hand1[i].y - hand2[i].y;
    const dz = hand1[i].z - hand2[i].z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    totalDistance += distance;
    validLandmarks++;
  }
  
  if (validLandmarks === 0) return 0;
  
  const averageDistance = totalDistance / validLandmarks;
  
  // Convert distance to similarity score
  const similarity = Math.max(0, 1 - (averageDistance / 0.2));
  
  // Apply additional weighting for critical landmarks (fingertips, joints)
  const criticalLandmarks = [4, 8, 12, 16, 20]; // Fingertips
  let criticalSimilarity = 0;
  let criticalCount = 0;
  
  for (const idx of criticalLandmarks) {
    if (idx < hand1.length && idx < hand2.length) {
      const dx = hand1[idx].x - hand2[idx].x;
      const dy = hand1[idx].y - hand2[idx].y;
      const dz = hand1[idx].z - hand2[idx].z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      criticalSimilarity += Math.max(0, 1 - (distance / 0.15));
      criticalCount++;
    }
  }
  
  if (criticalCount > 0) {
    criticalSimilarity /= criticalCount;
    // Weight the overall similarity: 70% general pose, 30% critical landmarks
    return (similarity * 0.7) + (criticalSimilarity * 0.3);
  }
  
  return similarity;
}

async function testNewGestureRecognition() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Test with letters A, B, C
    const testLetters = ['A', 'B', 'C'];
    
    for (const letter of testLetters) {
      console.log(`\n🧪 Testing gesture recognition for letter: ${letter}`);
      
      // Get stored gesture
      const [storedGestures] = await connection.execute('SELECT letter, landmarks FROM gestures WHERE letter = ? LIMIT 1', [letter]);
      
      if (storedGestures.length === 0) {
        console.log(`❌ No stored gesture found for letter ${letter}`);
        continue;
      }
      
      const storedLandmarks = JSON.parse(storedGestures[0].landmarks);
      console.log(`📊 Stored gesture has ${storedLandmarks.length} frames`);
      
      // Create test hand pose
      const testHandPose = createTestHandPose(letter);
      console.log(`🎯 Test hand pose created with ${testHandPose.length} landmarks`);
      
      // Normalize both hands
      const normalizedTestHand = normalizeHandToWrist(testHandPose);
      const normalizedStoredHand = normalizeHandToWrist(storedLandmarks[0][0]);
      
      // Calculate similarity
      const similarity = calculatePoseSimilarity(normalizedTestHand, normalizedStoredHand);
      const percentage = (similarity * 100).toFixed(1);
      
      console.log(`📈 Similarity for ${letter}: ${percentage}%`);
      console.log(`🎯 Threshold (80%): ${similarity >= 0.8 ? '✅ PASS' : '❌ FAIL'}`);
      
      // Show some landmark comparisons
      console.log(`📋 Sample landmark comparison:`);
      console.log(`  Test hand (normalized): [${normalizedTestHand.slice(0, 3).map(l => `(${l.x.toFixed(3)}, ${l.y.toFixed(3)})`).join(', ')}]`);
      console.log(`  Stored hand (normalized): [${normalizedStoredHand.slice(0, 3).map(l => `(${l.x.toFixed(3)}, ${l.y.toFixed(3)})`).join(', ')}]`);
    }
    
    console.log('\n🎉 Gesture recognition test completed!');
    
  } catch (error) {
    console.error('❌ Error testing gesture recognition:', error);
  } finally {
    if (connection) connection.end();
  }
}

testNewGestureRecognition();


