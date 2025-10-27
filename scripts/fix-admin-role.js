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

async function fixAdminRole() {
  let connection;
  
  try {
    console.log('Connecting to MySQL...');
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL successfully');

    // Use the database
    await connection.query(`USE ${dbConfig.database}`);

    // Update admin user role
    console.log('Updating admin user role...');
    const [result] = await connection.query(
      'UPDATE users SET role = ? WHERE email = ?',
      ['admin', 'kuadamn@gmail.com']
    );
    
    console.log('Admin role updated. Affected rows:', result.affectedRows);

    // Verify the update
    const [adminRows] = await connection.query('SELECT * FROM users WHERE email = ?', ['kuadamn@gmail.com']);
    if (adminRows.length > 0) {
      console.log('✅ Admin user updated successfully:', {
        id: adminRows[0].id,
        username: adminRows[0].username,
        email: adminRows[0].email,
        role: adminRows[0].role
      });
    }

  } catch (error) {
    console.error('❌ Failed to update admin role:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixAdminRole();


