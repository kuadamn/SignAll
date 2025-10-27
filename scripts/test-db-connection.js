const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
  multipleStatements: true
};

async function testConnection() {
  let connection;
  
  try {
    console.log('Testing database connection...');
    console.log('Config:', { ...dbConfig, password: '***' });
    
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');

    // Test query
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log('✅ Query successful. User count:', rows[0].count);

    // Test admin user
    const [adminRows] = await connection.query('SELECT * FROM users WHERE email = ?', ['kuadamn@gmail.com']);
    console.log('✅ Admin user found:', adminRows.length > 0 ? 'Yes' : 'No');
    if (adminRows.length > 0) {
      console.log('Admin user details:', {
        id: adminRows[0].id,
        username: adminRows[0].username,
        email: adminRows[0].email,
        role: adminRows[0].role
      });
    }

  } catch (error) {
    console.error('❌ Database connection failed:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testConnection();

