const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'signall_db',
};

async function testApiResponse() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');

    // Test the same query that the API uses
    const [result] = await connection.execute(
      'SELECT id, created_by, level, letter, word, description, landmarks, hand, is_active, created_at FROM gestures WHERE level = ? AND is_active = TRUE ORDER BY created_at ASC',
      [1]
    );

    console.log('📊 Raw database result:');
    console.log('  - Number of gestures:', result.length);
    
    if (result.length > 0) {
      const firstGesture = result[0];
      console.log('  - First gesture letter:', firstGesture.letter);
      console.log('  - Raw landmarks (first 100 chars):', firstGesture.landmarks.substring(0, 100));
      
      // Parse the landmarks like the API does
      const parsedLandmarks = JSON.parse(firstGesture.landmarks);
      console.log('  - Parsed landmarks structure:');
      console.log('    - Total frames:', parsedLandmarks.length);
      console.log('    - Hands per frame:', parsedLandmarks[0]?.length);
      console.log('    - Landmarks per hand:', parsedLandmarks[0]?.[0]?.length);
      console.log('    - First few landmarks:', parsedLandmarks[0]?.[0]?.slice(0, 3));
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) connection.end();
  }
}

testApiResponse();


