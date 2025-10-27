const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'signall_db',
};

async function checkLandmarkStructure() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');

    const [rows] = await connection.execute('SELECT id, letter, landmarks FROM gestures WHERE letter = ? LIMIT 1', ['A']);
    if (rows.length > 0) {
      const gesture = rows[0];
      const landmarks = JSON.parse(gesture.landmarks);
      console.log('📋 Gesture A landmark structure:');
      console.log('  - Total frames:', landmarks.length);
      console.log('  - Hands per frame:', landmarks[0]?.length);
      console.log('  - Landmarks per hand:', landmarks[0]?.[0]?.length);
      console.log('  - First few landmarks:', landmarks[0]?.[0]?.slice(0, 3));
      
      // Check if landmarks are properly structured
      if (landmarks[0]?.[0]?.length !== 21) {
        console.log('❌ PROBLEM: Each hand should have 21 landmarks, but found:', landmarks[0]?.[0]?.length);
      } else {
        console.log('✅ Landmark structure is correct');
      }
    }
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    if (connection) connection.end();
  }
}

checkLandmarkStructure();
