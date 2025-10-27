const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

async function testGestureAPI() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Test the exact query that getGesturesByLevel would use
    const level = 1;
    const [gestures] = await connection.execute(
      'SELECT * FROM gestures WHERE level = ? AND is_active = TRUE ORDER BY created_at DESC',
      [level]
    );
    
    console.log(`📊 Found ${gestures.length} gestures for level ${level}:`);
    gestures.forEach(gesture => {
      console.log(`  - ${gesture.letter}${gesture.word ? ` (${gesture.word})` : ''} - ID: ${gesture.id}`);
    });
    
    // Test getAllGestures query
    const [allGestures] = await connection.execute(
      'SELECT * FROM gestures WHERE is_active = TRUE ORDER BY level, created_at DESC'
    );
    
    console.log(`📊 Total active gestures: ${allGestures.length}`);
    
  } catch (error) {
    console.error('❌ Error testing gesture API:', error);
  } finally {
    if (connection) connection.end();
  }
}

testGestureAPI();


