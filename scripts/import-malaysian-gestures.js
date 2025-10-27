const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

// Malaysian Sign Language gestures data
const malaysianGestures = [
  // Letters
  { letter: 'A', word: 'Apple', description: 'Malaysian Sign Language letter A', level: 1, hand: 'right' },
  { letter: 'B', word: 'Ball', description: 'Malaysian Sign Language letter B', level: 1, hand: 'right' },
  { letter: 'C', word: 'Cat', description: 'Malaysian Sign Language letter C', level: 1, hand: 'right' },
  { letter: 'D', word: 'Dog', description: 'Malaysian Sign Language letter D', level: 1, hand: 'right' },
  { letter: 'E', word: 'Elephant', description: 'Malaysian Sign Language letter E', level: 1, hand: 'right' },
  { letter: 'F', word: 'Fish', description: 'Malaysian Sign Language letter F', level: 1, hand: 'right' },
  { letter: 'G', word: 'Goat', description: 'Malaysian Sign Language letter G', level: 1, hand: 'right' },
  { letter: 'H', word: 'House', description: 'Malaysian Sign Language letter H', level: 1, hand: 'right' },
  { letter: 'I', word: 'Ice', description: 'Malaysian Sign Language letter I', level: 1, hand: 'right' },
  { letter: 'J', word: 'Jump', description: 'Malaysian Sign Language letter J', level: 1, hand: 'right' },
  { letter: 'K', word: 'King', description: 'Malaysian Sign Language letter K', level: 1, hand: 'right' },
  { letter: 'L', word: 'Lion', description: 'Malaysian Sign Language letter L', level: 1, hand: 'right' },
  { letter: 'M', word: 'Moon', description: 'Malaysian Sign Language letter M', level: 1, hand: 'right' },
  { letter: 'N', word: 'Night', description: 'Malaysian Sign Language letter N', level: 1, hand: 'right' },
  { letter: 'O', word: 'Orange', description: 'Malaysian Sign Language letter O', level: 1, hand: 'right' },
  { letter: 'P', word: 'Pen', description: 'Malaysian Sign Language letter P', level: 1, hand: 'right' },
  { letter: 'Q', word: 'Queen', description: 'Malaysian Sign Language letter Q', level: 1, hand: 'right' },
  { letter: 'R', word: 'Rain', description: 'Malaysian Sign Language letter R', level: 1, hand: 'right' },
  { letter: 'S', word: 'Sun', description: 'Malaysian Sign Language letter S', level: 1, hand: 'right' },
  { letter: 'T', word: 'Tree', description: 'Malaysian Sign Language letter T', level: 1, hand: 'right' },
  { letter: 'U', word: 'Umbrella', description: 'Malaysian Sign Language letter U', level: 1, hand: 'right' },
  { letter: 'V', word: 'Vase', description: 'Malaysian Sign Language letter V', level: 1, hand: 'right' },
  { letter: 'W', word: 'Water', description: 'Malaysian Sign Language letter W', level: 1, hand: 'right' },
  { letter: 'X', word: 'X-ray', description: 'Malaysian Sign Language letter X', level: 1, hand: 'right' },
  { letter: 'Y', word: 'Yellow', description: 'Malaysian Sign Language letter Y', level: 1, hand: 'right' },
  { letter: 'Z', word: 'Zebra', description: 'Malaysian Sign Language letter Z', level: 1, hand: 'right' },
  
  // Numbers
  { letter: '0', word: 'Zero', description: 'Malaysian Sign Language number 0', level: 2, hand: 'right' },
  { letter: '1', word: 'One', description: 'Malaysian Sign Language number 1', level: 2, hand: 'right' },
  { letter: '2', word: 'Two', description: 'Malaysian Sign Language number 2', level: 2, hand: 'right' },
  { letter: '3', word: 'Three', description: 'Malaysian Sign Language number 3', level: 2, hand: 'right' },
  { letter: '4', word: 'Four', description: 'Malaysian Sign Language number 4', level: 2, hand: 'right' },
  { letter: '5', word: 'Five', description: 'Malaysian Sign Language number 5', level: 2, hand: 'right' },
  { letter: '6', word: 'Six', description: 'Malaysian Sign Language number 6', level: 2, hand: 'right' },
  { letter: '7', word: 'Seven', description: 'Malaysian Sign Language number 7', level: 2, hand: 'right' },
  { letter: '8', word: 'Eight', description: 'Malaysian Sign Language number 8', level: 2, hand: 'right' },
  { letter: '9', word: 'Nine', description: 'Malaysian Sign Language number 9', level: 2, hand: 'right' },
  
  // Common Words
  { letter: 'HELLO', word: 'Hello', description: 'Malaysian Sign Language greeting', level: 3, hand: 'right' },
  { letter: 'THANK_YOU', word: 'Thank You', description: 'Malaysian Sign Language gratitude', level: 3, hand: 'right' },
  { letter: 'PLEASE', word: 'Please', description: 'Malaysian Sign Language politeness', level: 3, hand: 'right' },
  { letter: 'SORRY', word: 'Sorry', description: 'Malaysian Sign Language apology', level: 3, hand: 'right' },
  { letter: 'YES', word: 'Yes', description: 'Malaysian Sign Language affirmation', level: 3, hand: 'right' },
  { letter: 'NO', word: 'No', description: 'Malaysian Sign Language negation', level: 3, hand: 'right' },
  { letter: 'GOOD', word: 'Good', description: 'Malaysian Sign Language positive', level: 3, hand: 'right' },
  { letter: 'BAD', word: 'Bad', description: 'Malaysian Sign Language negative', level: 3, hand: 'right' },
  { letter: 'FAMILY', word: 'Family', description: 'Malaysian Sign Language family', level: 3, hand: 'right' },
  { letter: 'FRIEND', word: 'Friend', description: 'Malaysian Sign Language friend', level: 3, hand: 'right' }
];

// Generate sample landmarks for each gesture
function generateSampleLandmarks(letter) {
  // This is a simplified landmark generation - in a real implementation,
  // these would be extracted from actual Malaysian Sign Language images
  const baseLandmarks = [
    { x: 0.5, y: 0.5, z: 0.0 }, // Wrist
    { x: 0.52, y: 0.48, z: 0.0 }, // Thumb cmc
    { x: 0.54, y: 0.46, z: 0.0 }, // Thumb mcp
    { x: 0.56, y: 0.44, z: 0.0 }, // Thumb ip
    { x: 0.58, y: 0.42, z: 0.0 }, // Thumb tip
    { x: 0.48, y: 0.52, z: 0.0 }, // Index mcp
    { x: 0.46, y: 0.54, z: 0.0 }, // Index pip
    { x: 0.44, y: 0.56, z: 0.0 }, // Index dip
    { x: 0.42, y: 0.58, z: 0.0 }, // Index tip
    { x: 0.46, y: 0.48, z: 0.0 }, // Middle mcp
    { x: 0.44, y: 0.50, z: 0.0 }, // Middle pip
    { x: 0.42, y: 0.52, z: 0.0 }, // Middle dip
    { x: 0.40, y: 0.54, z: 0.0 }, // Middle tip
    { x: 0.50, y: 0.46, z: 0.0 }, // Ring mcp
    { x: 0.48, y: 0.48, z: 0.0 }, // Ring pip
    { x: 0.46, y: 0.50, z: 0.0 }, // Ring dip
    { x: 0.44, y: 0.52, z: 0.0 }, // Ring tip
    { x: 0.52, y: 0.50, z: 0.0 }, // Pinky mcp
    { x: 0.50, y: 0.52, z: 0.0 }, // Pinky pip
    { x: 0.48, y: 0.54, z: 0.0 }, // Pinky dip
    { x: 0.46, y: 0.56, z: 0.0 }  // Pinky tip
  ];
  
  // Modify landmarks based on the specific gesture
  const modified = [...baseLandmarks];
  
  switch (letter.toUpperCase()) {
    case 'A':
      // Fist with thumb tucked
      modified[4] = { x: 0.4, y: 0.4, z: 0.0 }; // Thumb tip tucked
      break;
    case 'B':
      // All fingers extended
      modified[8] = { x: 0.6, y: 0.3, z: 0.0 }; // Index tip extended
      modified[12] = { x: 0.6, y: 0.4, z: 0.0 }; // Middle tip extended
      modified[16] = { x: 0.6, y: 0.5, z: 0.0 }; // Ring tip extended
      modified[20] = { x: 0.6, y: 0.6, z: 0.0 }; // Pinky tip extended
      break;
    case 'C':
      // Curved fingers like C
      modified[8] = { x: 0.55, y: 0.35, z: 0.0 }; // Index tip curved
      modified[12] = { x: 0.55, y: 0.45, z: 0.0 }; // Middle tip curved
      modified[16] = { x: 0.55, y: 0.55, z: 0.0 }; // Ring tip curved
      modified[20] = { x: 0.55, y: 0.65, z: 0.0 }; // Pinky tip curved
      break;
    case 'HELLO':
      // Wave gesture
      modified[8] = { x: 0.7, y: 0.3, z: 0.0 }; // Index tip for wave
      modified[12] = { x: 0.7, y: 0.4, z: 0.0 }; // Middle tip for wave
      modified[16] = { x: 0.7, y: 0.5, z: 0.0 }; // Ring tip for wave
      modified[20] = { x: 0.7, y: 0.6, z: 0.0 }; // Pinky tip for wave
      break;
    default:
      // Keep original landmarks for other gestures
      break;
  }
  
  return [[modified]]; // Return as array of frames with one hand
}

async function importMalaysianGestures() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Clear existing gestures first
    console.log('🗑️ Clearing existing gestures...');
    await connection.execute('DELETE FROM gestures');
    console.log('✅ Existing gestures cleared');
    
    // Import Malaysian Sign Language gestures
    console.log('📥 Importing Malaysian Sign Language gestures...');
    
    for (const gesture of malaysianGestures) {
      const landmarks = JSON.stringify(generateSampleLandmarks(gesture.letter));
      
      await connection.execute(
        `INSERT INTO gestures (level, letter, word, description, landmarks, hand, created_by, is_active, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          gesture.level,
          gesture.letter,
          gesture.word,
          gesture.description,
          landmarks,
          gesture.hand,
          'admin',
          1
        ]
      );
      
      console.log(`✅ Imported: ${gesture.letter} (${gesture.word}) - Level ${gesture.level}`);
    }
    
    console.log(`🎉 Successfully imported ${malaysianGestures.length} Malaysian Sign Language gestures!`);
    
    // Show summary
    const [levelCounts] = await connection.execute('SELECT level, COUNT(*) as count FROM gestures GROUP BY level ORDER BY level');
    console.log('📊 Import Summary:');
    levelCounts.forEach(level => {
      console.log(`  - Level ${level.level}: ${level.count} gestures`);
    });
    
  } catch (error) {
    console.error('❌ Error importing Malaysian gestures:', error);
  } finally {
    if (connection) connection.end();
  }
}

importMalaysianGestures();
