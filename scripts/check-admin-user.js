const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
};

async function checkAdminUser() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL successfully');
    
    // Check admin user details
    const [users] = await connection.execute('SELECT id, username, email, role, password_hash FROM users WHERE role = "admin"');
    
    if (users.length === 0) {
      console.log('❌ No admin user found');
      return;
    }
    
    console.log('👤 Admin user found:');
    users.forEach(user => {
      console.log(`  - ID: ${user.id}`);
      console.log(`  - Username: ${user.username}`);
      console.log(`  - Email: ${user.email}`);
      console.log(`  - Role: ${user.role}`);
      console.log(`  - Password Hash: ${user.password_hash.substring(0, 20)}...`);
    });
    
    // Test password verification
    const adminUser = users[0];
    const testPassword = 'admin123';
    const isPasswordValid = await bcrypt.compare(testPassword, adminUser.password_hash);
    
    console.log(`🔐 Password test for "${testPassword}": ${isPasswordValid ? '✅ Valid' : '❌ Invalid'}`);
    
    if (!isPasswordValid) {
      console.log('🔧 Fixing admin password...');
      const newHashedPassword = await bcrypt.hash('admin123', 12);
      await connection.execute(
        'UPDATE users SET password_hash = ? WHERE id = ?',
        [newHashedPassword, adminUser.id]
      );
      console.log('✅ Admin password updated successfully');
      
      // Verify the fix
      const [updatedUser] = await connection.execute('SELECT password_hash FROM users WHERE id = ?', [adminUser.id]);
      const isFixed = await bcrypt.compare('admin123', updatedUser[0].password_hash);
      console.log(`🔐 Password verification after fix: ${isFixed ? '✅ Valid' : '❌ Invalid'}`);
    }
    
  } catch (error) {
    console.error('❌ Error checking admin user:', error);
  } finally {
    if (connection) connection.end();
  }
}

checkAdminUser();


