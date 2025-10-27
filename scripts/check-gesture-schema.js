const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

async function checkGestureSchema() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Check the gestures table schema
    const [columns] = await connection.execute('DESCRIBE gestures');
    console.log('📋 Gestures table schema:');
    columns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Key ? `(${col.Key})` : ''}`);
    });
    
    // Check a sample gesture
    const [gestures] = await connection.execute('SELECT * FROM gestures LIMIT 1');
    if (gestures.length > 0) {
      console.log('📝 Sample gesture data:');
      console.log(JSON.stringify(gestures[0], null, 2));
    }
    
  } catch (error) {
    console.error('❌ Error checking gesture schema:', error);
  } finally {
    if (connection) connection.end();
  }
}

checkGestureSchema();


