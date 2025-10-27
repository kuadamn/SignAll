const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

// Create test hand poses with variations
function createVariedHandPose(baseLetter, variation) {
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

  // Create the base pose for letter A
  let modifiedHand = baseHand.map((landmark, index) => {
    if (index >= 5 && index <= 20) { // All fingers closed
      return { ...landmark, y: landmark.y + 0.1 };
    }
    if (index >= 1 && index <= 4) { // Thumb extended
      return { ...landmark, x: landmark.x - 0.05 };
    }
    return landmark;
  });

  // Apply variations
  switch (variation) {
    case 'close':
      // Very close to the stored pose
      return modifiedHand;
      
    case 'slightly_off':
      // Slightly different pose
      return modifiedHand.map((landmark, index) => {
        if (index >= 5 && index <= 8) { // Index finger slightly different
          return { ...landmark, y: landmark.y - 0.02 };
        }
        return landmark;
      });
      
    case 'moderately_off':
      // Moderately different pose
      return modifiedHand.map((landmark, index) => {
        if (index >= 5 && index <= 20) { // Fingers more open
          return { ...landmark, y: landmark.y - 0.05 };
        }
        return landmark;
      });
      
    case 'very_different':
      // Very different pose (like letter B)
      return baseHand.map((landmark, index) => {
        if (index >= 5 && index <= 20) { // All fingers extended
          return { ...landmark, y: landmark.y - 0.1 };
        }
        if (index >= 1 && index <= 4) { // Thumb tucked
          return { ...landmark, x: landmark.x + 0.05, y: landmark.y + 0.05 };
        }
        return landmark;
      });
      
    default:
      return modifiedHand;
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

async function testGestureVariations() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Get stored gesture A
    const [storedGestures] = await connection.execute('SELECT letter, landmarks FROM gestures WHERE letter = "A" LIMIT 1');
    
    if (storedGestures.length === 0) {
      console.log('❌ No stored gesture found for letter A');
      return;
    }
    
    const storedLandmarks = JSON.parse(storedGestures[0].landmarks);
    const normalizedStoredHand = normalizeHandToWrist(storedLandmarks[0][0]);
    
    console.log('🧪 Testing gesture recognition with different pose variations:');
    console.log('📊 Target: Letter A (fist with thumb out)');
    console.log('🎯 Threshold: 80%\n');
    
    const variations = [
      { name: 'close', description: 'Very close to stored pose' },
      { name: 'slightly_off', description: 'Slightly different pose' },
      { name: 'moderately_off', description: 'Moderately different pose' },
      { name: 'very_different', description: 'Very different pose (like letter B)' }
    ];
    
    for (const variation of variations) {
      console.log(`\n🔍 Testing variation: ${variation.description}`);
      
      // Create test hand pose
      const testHandPose = createVariedHandPose('A', variation.name);
      const normalizedTestHand = normalizeHandToWrist(testHandPose);
      
      // Calculate similarity
      const similarity = calculatePoseSimilarity(normalizedTestHand, normalizedStoredHand);
      const percentage = (similarity * 100).toFixed(1);
      
      console.log(`📈 Similarity: ${percentage}%`);
      console.log(`🎯 Result: ${similarity >= 0.8 ? '✅ ACCEPTED' : '❌ REJECTED'}`);
      
      // Show average distance for context
      let totalDistance = 0;
      for (let i = 0; i < normalizedTestHand.length; i++) {
        const dx = normalizedTestHand[i].x - normalizedStoredHand[i].x;
        const dy = normalizedTestHand[i].y - normalizedStoredHand[i].y;
        const dz = normalizedTestHand[i].z - normalizedStoredHand[i].z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        totalDistance += distance;
      }
      const averageDistance = (totalDistance / normalizedTestHand.length).toFixed(4);
      console.log(`📏 Average landmark distance: ${averageDistance}`);
    }
    
    console.log('\n🎉 Gesture variation test completed!');
    console.log('💡 The system should accept close matches and reject very different poses.');
    
  } catch (error) {
    console.error('❌ Error testing gesture variations:', error);
  } finally {
    if (connection) connection.end();
  }
}

testGestureVariations();


