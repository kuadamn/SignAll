const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

async function fixGesturesTable() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Check current table structure
    const [columns] = await connection.query('SHOW COLUMNS FROM gestures');
    console.log('📋 Current gestures table columns:');
    columns.forEach(col => console.log(`  - ${col.Field} (${col.Type})`));
    
    // Add missing columns
    const hasUpdatedAt = columns.some(col => col.Field === 'updated_at');
    if (!hasUpdatedAt) {
      console.log('🔧 Adding updated_at column...');
      await connection.query('ALTER TABLE gestures ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
      console.log('✅ updated_at column added');
    } else {
      console.log('✅ updated_at column already exists');
    }
    
    console.log('🎉 Gestures table schema fixed successfully!');
    
  } catch (error) {
    console.error('❌ Error fixing gestures table:', error);
  } finally {
    if (connection) connection.end();
  }
}

fixGesturesTable();


