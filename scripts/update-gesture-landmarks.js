const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

// Generate more realistic landmark data for testing
function generateRealisticLandmarks(letter) {
  // Create a simple hand pose that varies by letter
  const baseLandmarks = [
    // Thumb
    { x: 0.5, y: 0.5, z: 0 },
    { x: 0.52, y: 0.48, z: 0 },
    { x: 0.54, y: 0.46, z: 0 },
    { x: 0.56, y: 0.44, z: 0 },
    // Index finger
    { x: 0.48, y: 0.52, z: 0 },
    { x: 0.46, y: 0.54, z: 0 },
    { x: 0.44, y: 0.56, z: 0 },
    { x: 0.42, y: 0.58, z: 0 },
    // Middle finger
    { x: 0.5, y: 0.5, z: 0 },
    { x: 0.5, y: 0.45, z: 0 },
    { x: 0.5, y: 0.4, z: 0 },
    { x: 0.5, y: 0.35, z: 0 },
    // Ring finger
    { x: 0.52, y: 0.5, z: 0 },
    { x: 0.52, y: 0.45, z: 0 },
    { x: 0.52, y: 0.4, z: 0 },
    { x: 0.52, y: 0.35, z: 0 },
    // Pinky
    { x: 0.54, y: 0.5, z: 0 },
    { x: 0.54, y: 0.45, z: 0 },
    { x: 0.54, y: 0.4, z: 0 },
    { x: 0.54, y: 0.35, z: 0 },
    // Wrist
    { x: 0.5, y: 0.6, z: 0 }
  ];

  // Modify landmarks based on letter to create distinct poses
  const letterCode = letter.charCodeAt(0);
  const variation = (letterCode % 10) / 100; // 0.0 to 0.9 variation

  return baseLandmarks.map((landmark, index) => ({
    x: Math.max(0, Math.min(1, landmark.x + (Math.sin(index + letterCode) * variation))),
    y: Math.max(0, Math.min(1, landmark.y + (Math.cos(index + letterCode) * variation))),
    z: landmark.z + (Math.sin(index * 2 + letterCode) * variation * 0.1)
  }));
}

async function updateGestureLandmarks() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Get all gestures
    const [gestures] = await connection.execute('SELECT id, letter FROM gestures ORDER BY id');
    console.log(`📊 Found ${gestures.length} gestures to update`);
    
    for (const gesture of gestures) {
      const newLandmarks = generateRealisticLandmarks(gesture.letter);
      const landmarksJson = JSON.stringify([[newLandmarks]]); // Single frame, single hand
      
      await connection.execute(
        'UPDATE gestures SET landmarks = ? WHERE id = ?',
        [landmarksJson, gesture.id]
      );
      
      console.log(`✅ Updated gesture ${gesture.letter} (ID: ${gesture.id})`);
    }
    
    console.log('🎉 All gesture landmarks updated successfully!');
    
    // Show a sample
    const [sample] = await connection.execute('SELECT letter, landmarks FROM gestures WHERE letter = "A" LIMIT 1');
    if (sample.length > 0) {
      const landmarks = JSON.parse(sample[0].landmarks);
      console.log('📋 Sample updated landmarks for letter A:');
      console.log('  - Frames:', landmarks.length);
      console.log('  - Hands per frame:', landmarks[0]?.length);
      console.log('  - Landmarks per hand:', landmarks[0]?.[0]?.length);
      console.log('  - First few landmarks:', landmarks[0]?.[0]?.slice(0, 3));
    }
    
  } catch (error) {
    console.error('❌ Error updating gesture landmarks:', error);
  } finally {
    if (connection) connection.end();
  }
}

updateGestureLandmarks();


