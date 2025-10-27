const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

async function checkGestures() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Check if gestures table exists
    const [tables] = await connection.execute("SHOW TABLES LIKE 'gestures'");
    if (tables.length === 0) {
      console.log('❌ Gestures table does not exist');
      return;
    }
    
    // Count total gestures
    const [countResult] = await connection.execute('SELECT COUNT(*) as total FROM gestures');
    const totalGestures = countResult[0].total;
    console.log(`📊 Total gestures in database: ${totalGestures}`);
    
    if (totalGestures > 0) {
      // Get sample gestures
      const [gestures] = await connection.execute('SELECT id, letter, word, level, created_at FROM gestures LIMIT 10');
      console.log('📝 Sample gestures:');
      gestures.forEach(gesture => {
        console.log(`  - ${gesture.letter}${gesture.word ? ` (${gesture.word})` : ''} - Level ${gesture.level} - ${gesture.created_at}`);
      });
      
      // Count by level
      const [levelCounts] = await connection.execute('SELECT level, COUNT(*) as count FROM gestures GROUP BY level ORDER BY level');
      console.log('📈 Gestures by level:');
      levelCounts.forEach(level => {
        console.log(`  - Level ${level.level}: ${level.count} gestures`);
      });
    } else {
      console.log('❌ No gestures found in database');
    }
    
  } catch (error) {
    console.error('❌ Error checking gestures:', error);
  } finally {
    if (connection) connection.end();
  }
}

checkGestures();


