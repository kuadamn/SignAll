const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

// Create realistic hand poses for different letters
function createRealisticHandPose(letter) {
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

  // Modify the pose based on the letter
  const letterCode = letter.charCodeAt(0);
  const modifiedHand = baseHand.map((landmark, index) => {
    let newLandmark = { ...landmark };
    
    switch (letter) {
      case 'A':
        // Fist with thumb out
        if (index >= 5 && index <= 20) { // All fingers closed
          newLandmark.y += 0.1;
        }
        if (index >= 1 && index <= 4) { // Thumb extended
          newLandmark.x -= 0.05;
        }
        break;
        
      case 'B':
        // All fingers extended, thumb tucked
        if (index >= 5 && index <= 20) { // All fingers extended
          newLandmark.y -= 0.1;
        }
        if (index >= 1 && index <= 4) { // Thumb tucked
          newLandmark.x += 0.05;
          newLandmark.y += 0.05;
        }
        break;
        
      case 'C':
        // C shape - fingers curved
        if (index >= 5 && index <= 20) { // Fingers curved
          newLandmark.x += (index % 4) * 0.02;
          newLandmark.y += 0.05;
        }
        break;
        
      case 'D':
        // Only index finger extended
        if (index >= 5 && index <= 8) { // Index finger extended
          newLandmark.y -= 0.1;
        }
        if (index >= 9 && index <= 20) { // Other fingers closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'E':
        // All fingers closed, thumb out
        if (index >= 5 && index <= 20) { // All fingers closed
          newLandmark.y += 0.15;
        }
        if (index >= 1 && index <= 4) { // Thumb extended
          newLandmark.x -= 0.08;
        }
        break;
        
      case 'F':
        // Index and thumb touching, other fingers extended
        if (index >= 5 && index <= 8) { // Index finger
          newLandmark.x -= 0.03;
          newLandmark.y -= 0.05;
        }
        if (index >= 1 && index <= 4) { // Thumb
          newLandmark.x -= 0.05;
          newLandmark.y -= 0.05;
        }
        if (index >= 9 && index <= 20) { // Other fingers extended
          newLandmark.y -= 0.08;
        }
        break;
        
      case 'G':
        // Index finger pointing, thumb extended
        if (index >= 5 && index <= 8) { // Index finger pointing
          newLandmark.y -= 0.15;
        }
        if (index >= 1 && index <= 4) { // Thumb extended
          newLandmark.x -= 0.06;
        }
        if (index >= 9 && index <= 20) { // Other fingers closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'H':
        // Index and middle fingers extended, others closed
        if (index >= 5 && index <= 12) { // Index and middle extended
          newLandmark.y -= 0.1;
        }
        if (index >= 13 && index <= 20) { // Ring and pinky closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'I':
        // Pinky extended, others closed
        if (index >= 17 && index <= 20) { // Pinky extended
          newLandmark.y -= 0.1;
        }
        if (index >= 1 && index <= 16) { // Others closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'J':
        // Pinky extended with movement (curved)
        if (index >= 17 && index <= 20) { // Pinky extended and curved
          newLandmark.y -= 0.1;
          newLandmark.x += 0.05;
        }
        if (index >= 1 && index <= 16) { // Others closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'K':
        // Index and middle fingers extended, thumb out
        if (index >= 5 && index <= 12) { // Index and middle extended
          newLandmark.y -= 0.1;
        }
        if (index >= 1 && index <= 4) { // Thumb extended
          newLandmark.x -= 0.05;
        }
        if (index >= 13 && index <= 20) { // Ring and pinky closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'L':
        // Index finger and thumb extended
        if (index >= 5 && index <= 8) { // Index finger extended
          newLandmark.y -= 0.1;
        }
        if (index >= 1 && index <= 4) { // Thumb extended
          newLandmark.x -= 0.05;
        }
        if (index >= 9 && index <= 20) { // Other fingers closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'M':
        // Three fingers down, thumb and pinky out
        if (index >= 1 && index <= 4) { // Thumb out
          newLandmark.x -= 0.05;
        }
        if (index >= 5 && index <= 16) { // Middle three fingers down
          newLandmark.y += 0.1;
        }
        if (index >= 17 && index <= 20) { // Pinky out
          newLandmark.x += 0.05;
        }
        break;
        
      case 'N':
        // Two fingers down, thumb and two fingers out
        if (index >= 1 && index <= 4) { // Thumb out
          newLandmark.x -= 0.05;
        }
        if (index >= 5 && index <= 12) { // Index and middle down
          newLandmark.y += 0.1;
        }
        if (index >= 13 && index <= 20) { // Ring and pinky out
          newLandmark.x += 0.05;
        }
        break;
        
      case 'O':
        // O shape - all fingers curved to touch
        if (index >= 5 && index <= 20) { // All fingers curved
          newLandmark.x += (index % 4) * 0.01;
          newLandmark.y += 0.08;
        }
        if (index >= 1 && index <= 4) { // Thumb curved
          newLandmark.x -= 0.03;
          newLandmark.y += 0.05;
        }
        break;
        
      case 'P':
        // Index finger pointing down, thumb extended
        if (index >= 5 && index <= 8) { // Index finger pointing down
          newLandmark.y += 0.1;
        }
        if (index >= 1 && index <= 4) { // Thumb extended
          newLandmark.x -= 0.05;
        }
        if (index >= 9 && index <= 20) { // Other fingers closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'Q':
        // Index finger and thumb touching, others extended
        if (index >= 5 && index <= 8) { // Index finger
          newLandmark.x -= 0.03;
          newLandmark.y -= 0.05;
        }
        if (index >= 1 && index <= 4) { // Thumb
          newLandmark.x -= 0.05;
          newLandmark.y -= 0.05;
        }
        if (index >= 9 && index <= 20) { // Other fingers extended
          newLandmark.y -= 0.08;
        }
        break;
        
      case 'R':
        // Index and middle fingers crossed, others closed
        if (index >= 5 && index <= 8) { // Index finger
          newLandmark.y -= 0.1;
          newLandmark.x -= 0.02;
        }
        if (index >= 9 && index <= 12) { // Middle finger
          newLandmark.y -= 0.1;
          newLandmark.x += 0.02;
        }
        if (index >= 1 && index <= 4 || index >= 13 && index <= 20) { // Others closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'S':
        // Fist
        if (index >= 1 && index <= 20) { // All fingers closed
          newLandmark.y += 0.15;
        }
        break;
        
      case 'T':
        // Thumb between index and middle fingers
        if (index >= 1 && index <= 4) { // Thumb
          newLandmark.x -= 0.02;
          newLandmark.y -= 0.05;
        }
        if (index >= 5 && index <= 12) { // Index and middle
          newLandmark.y -= 0.1;
        }
        if (index >= 13 && index <= 20) { // Ring and pinky closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'U':
        // Index and middle fingers extended together
        if (index >= 5 && index <= 12) { // Index and middle extended
          newLandmark.y -= 0.1;
        }
        if (index >= 1 && index <= 4 || index >= 13 && index <= 20) { // Others closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'V':
        // Index and middle fingers extended apart
        if (index >= 5 && index <= 8) { // Index finger
          newLandmark.y -= 0.1;
          newLandmark.x -= 0.03;
        }
        if (index >= 9 && index <= 12) { // Middle finger
          newLandmark.y -= 0.1;
          newLandmark.x += 0.03;
        }
        if (index >= 1 && index <= 4 || index >= 13 && index <= 20) { // Others closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'W':
        // Three fingers extended (index, middle, ring)
        if (index >= 5 && index <= 16) { // Three fingers extended
          newLandmark.y -= 0.1;
        }
        if (index >= 1 && index <= 4 || index >= 17 && index <= 20) { // Thumb and pinky closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'X':
        // Index finger bent, others extended
        if (index >= 5 && index <= 8) { // Index finger bent
          newLandmark.y += 0.05;
        }
        if (index >= 9 && index <= 20) { // Other fingers extended
          newLandmark.y -= 0.1;
        }
        break;
        
      case 'Y':
        // Pinky and thumb extended, others closed
        if (index >= 1 && index <= 4) { // Thumb extended
          newLandmark.x -= 0.05;
        }
        if (index >= 17 && index <= 20) { // Pinky extended
          newLandmark.x += 0.05;
        }
        if (index >= 5 && index <= 16) { // Other fingers closed
          newLandmark.y += 0.1;
        }
        break;
        
      case 'Z':
        // Z shape - index finger pointing, middle finger bent
        if (index >= 5 && index <= 8) { // Index finger pointing
          newLandmark.y -= 0.1;
        }
        if (index >= 9 && index <= 12) { // Middle finger bent
          newLandmark.y += 0.05;
        }
        if (index >= 1 && index <= 4 || index >= 13 && index <= 20) { // Others closed
          newLandmark.y += 0.1;
        }
        break;
        
      default:
        // Default pose for numbers and words
        if (index >= 5 && index <= 20) { // All fingers extended
          newLandmark.y -= 0.1;
        }
        break;
    }
    
    return newLandmark;
  });
  
  return modifiedHand;
}

async function createRealisticGestures() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Get all gestures
    const [gestures] = await connection.execute('SELECT id, letter FROM gestures ORDER BY id');
    console.log(`📊 Found ${gestures.length} gestures to update`);
    
    for (const gesture of gestures) {
      const realisticLandmarks = createRealisticHandPose(gesture.letter);
      const landmarksJson = JSON.stringify([[realisticLandmarks]]); // Single frame, single hand
      
      await connection.execute(
        'UPDATE gestures SET landmarks = ? WHERE id = ?',
        [landmarksJson, gesture.id]
      );
      
      console.log(`✅ Updated gesture ${gesture.letter} (ID: ${gesture.id}) with realistic pose`);
    }
    
    console.log('🎉 All gestures updated with realistic hand poses!');
    
    // Show a sample
    const [sample] = await connection.execute('SELECT letter, landmarks FROM gestures WHERE letter = "A" LIMIT 1');
    if (sample.length > 0) {
      const landmarks = JSON.parse(sample[0].landmarks);
      console.log('📋 Sample realistic landmarks for letter A:');
      console.log('  - Frames:', landmarks.length);
      console.log('  - Hands per frame:', landmarks[0]?.length);
      console.log('  - Landmarks per hand:', landmarks[0]?.[0]?.length);
      console.log('  - First few landmarks:', landmarks[0]?.[0]?.slice(0, 5));
    }
    
  } catch (error) {
    console.error('❌ Error creating realistic gestures:', error);
  } finally {
    if (connection) connection.end();
  }
}

createRealisticGestures();


