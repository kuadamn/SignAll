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

async function initializeDatabase() {
  let connection;
  
  try {
    console.log('Connecting to MySQL...');
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL successfully');

    // Create database if it doesn't exist
    console.log('Creating database...');
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.query(`USE ${dbConfig.database}`);

    // Create tables
    console.log('Creating tables...');
    
    // Users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        last_login TIMESTAMP NULL,
        is_active BOOLEAN DEFAULT TRUE,
        profile_data JSON NULL,
        INDEX idx_email (email),
        INDEX idx_username (username),
        INDEX idx_role (role),
        INDEX idx_created_at (created_at)
      )
    `);

    // Gestures table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS gestures (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        level INT NOT NULL,
        letter VARCHAR(10) NOT NULL,
        word VARCHAR(100) DEFAULT '',
        description TEXT,
        landmarks JSON NOT NULL,
        hand ENUM('left', 'right', 'both') DEFAULT 'right',
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_level (level),
        INDEX idx_letter (letter),
        INDEX idx_is_active (is_active)
      )
    `);

    // User progress table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_progress (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        level INT NOT NULL,
        gesture_id VARCHAR(36) NOT NULL,
        attempts INT DEFAULT 0,
        successful_attempts INT DEFAULT 0,
        best_score DECIMAL(5,2) DEFAULT 0.00,
        last_attempt TIMESTAMP NULL,
        completed_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_gesture (user_id, gesture_id),
        INDEX idx_user_id (user_id),
        INDEX idx_level (level),
        INDEX idx_completed_at (completed_at)
      )
    `);

    // Tutorial completion table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS tutorial_completion (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        has_completed BOOLEAN DEFAULT FALSE,
        completed_at TIMESTAMP NULL,
        skipped_at TIMESTAMP NULL,
        tutorial_version VARCHAR(20) DEFAULT '1.0',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_tutorial (user_id),
        INDEX idx_user_id (user_id),
        INDEX idx_has_completed (has_completed)
      )
    `);

    // User settings table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_settings (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        language VARCHAR(10) DEFAULT 'en',
        theme VARCHAR(20) DEFAULT 'light',
        camera_settings JSON NULL,
        notification_settings JSON NULL,
        accessibility_settings JSON NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_user_settings (user_id),
        INDEX idx_user_id (user_id)
      )
    `);

    // Session table for managing user sessions
    await connection.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        session_token VARCHAR(255) NOT NULL UNIQUE,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        ip_address VARCHAR(45) NULL,
        user_agent TEXT NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_session_token (session_token),
        INDEX idx_expires_at (expires_at)
      )
    `);

    console.log('Tables created successfully');

    // Create default admin user
    console.log('Creating default admin user...');
    const adminId = 'mgpx62pw8ssg8l02c7w';
    const adminPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    await connection.query(`
      INSERT IGNORE INTO users (id, username, email, password_hash, role, created_at) 
      VALUES (?, ?, ?, ?, 'admin', NOW())
    `, [adminId, 'adamn', 'kuadamn@gmail.com', hashedPassword]);

    console.log('Default admin user created:');
    console.log('Username: adamn');
    console.log('Email: kuadamn@gmail.com');
    console.log('Password: admin123');

    console.log('Database initialization completed successfully!');

  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run initialization
initializeDatabase();