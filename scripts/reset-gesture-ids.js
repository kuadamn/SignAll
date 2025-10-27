const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

async function resetGestureIds() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Clear all gestures
    console.log('🗑️ Clearing all gestures...');
    await connection.execute('DELETE FROM gestures');
    console.log('✅ All gestures cleared');
    
    // Reset auto-increment
    console.log('🔄 Resetting auto-increment...');
    await connection.execute('ALTER TABLE gestures AUTO_INCREMENT = 1');
    console.log('✅ Auto-increment reset');
    
    // Test insert
    console.log('🧪 Testing insert...');
    const [result] = await connection.execute(
      `INSERT INTO gestures (level, letter, word, description, landmarks, hand, created_by, is_active, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [1, 'TEST', 'Test', 'Test gesture', '[]', 'right', 'admin', 1]
    );
    console.log('✅ Test insert successful, ID:', result.insertId);
    
    // Clean up test
    await connection.execute('DELETE FROM gestures WHERE letter = ?', ['TEST']);
    console.log('✅ Test gesture cleaned up');
    
  } catch (error) {
    console.error('❌ Error resetting gesture IDs:', error);
  } finally {
    if (connection) connection.end();
  }
}

resetGestureIds();


