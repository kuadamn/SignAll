const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
  multipleStatements: true
};

async function fixDatabase() {
  let connection;
  
  try {
    console.log('Connecting to MySQL...');
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL successfully');

    // Use the database
    await connection.query(`USE ${dbConfig.database}`);

    // Check if role column exists
    console.log('Checking users table structure...');
    const [columns] = await connection.query('DESCRIBE users');
    console.log('Current columns:', columns.map(col => col.Field));

    // Add role column if it doesn't exist
    const hasRoleColumn = columns.some(col => col.Field === 'role');
    if (!hasRoleColumn) {
      console.log('Adding role column...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN role ENUM('user', 'admin') DEFAULT 'user' AFTER password_hash
      `);
      console.log('Role column added successfully');
    } else {
      console.log('Role column already exists');
    }

    // Check if other missing columns exist and add them
    const hasLastLoginColumn = columns.some(col => col.Field === 'last_login');
    if (!hasLastLoginColumn) {
      console.log('Adding last_login column...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN last_login TIMESTAMP NULL AFTER updated_at
      `);
      console.log('last_login column added successfully');
    }

    const hasIsActiveColumn = columns.some(col => col.Field === 'is_active');
    if (!hasIsActiveColumn) {
      console.log('Adding is_active column...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER last_login
      `);
      console.log('is_active column added successfully');
    }

    const hasProfileDataColumn = columns.some(col => col.Field === 'profile_data');
    if (!hasProfileDataColumn) {
      console.log('Adding profile_data column...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN profile_data JSON NULL AFTER is_active
      `);
      console.log('profile_data column added successfully');
    }

    // Create admin user
    console.log('Creating default admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    await connection.query(`
      INSERT IGNORE INTO users (id, username, email, password_hash, role, created_at) 
      VALUES ('mgpx62pw8ssg8l02c7w', 'adamn', 'kuadamn@gmail.com', ?, 'admin', NOW())
    `, [hashedPassword]);
    
    console.log('Admin user created successfully');
    console.log('Database fix completed successfully!');

  } catch (error) {
    console.error('Database fix failed:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixDatabase();
