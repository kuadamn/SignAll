// MySQL Database Configuration and Connection
// This module handles database connections and provides a clean interface for database operations

import mysql from 'mysql2/promise';

// Database configuration
export interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit?: number;
  acquireTimeout?: number;
  timeout?: number;
}

// Default configuration (can be overridden with environment variables)
const defaultConfig: DatabaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'signall_db',
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
  acquireTimeout: parseInt(process.env.DB_ACQUIRE_TIMEOUT || '60000'),
  timeout: parseInt(process.env.DB_TIMEOUT || '60000')
};

// Connection pool
let pool: mysql.Pool | null = null;

/**
 * Initialize database connection pool
 */
export async function initializeDatabase(config: DatabaseConfig = defaultConfig): Promise<void> {
  try {
    if (pool) {
      await pool.end();
    }

    pool = mysql.createPool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      connectionLimit: config.connectionLimit,
      waitForConnections: true,
      queueLimit: 0,
      // Enable multiple statements for schema creation
      multipleStatements: true
    });

    console.log('Database connection pool initialized successfully');
    
    // Test the connection
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    
    console.log('Database connection test successful');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Get database connection from pool
 */
export async function getConnection(): Promise<mysql.PoolConnection> {
  if (!pool) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return await pool.getConnection();
}

/**
 * Execute a query with parameters
 */
export async function executeQuery<T = any>(
  query: string, 
  params: any[] = []
): Promise<T[]> {
  const connection = await getConnection();
  try {
    const [rows] = await connection.execute(query, params);
    return rows as T[];
  } finally {
    connection.release();
  }
}

/**
 * Execute a single query (for INSERT, UPDATE, DELETE)
 */
export async function executeSingleQuery(
  query: string, 
  params: any[] = []
): Promise<mysql.ResultSetHeader> {
  const connection = await getConnection();
  try {
    const [result] = await connection.execute(query, params);
    return result as mysql.ResultSetHeader;
  } finally {
    connection.release();
  }
}

/**
 * Begin a transaction
 */
export async function beginTransaction(): Promise<mysql.PoolConnection> {
  const connection = await getConnection();
  await connection.beginTransaction();
  return connection;
}

/**
 * Commit a transaction
 */
export async function commitTransaction(connection: mysql.PoolConnection): Promise<void> {
  await connection.commit();
  connection.release();
}

/**
 * Rollback a transaction
 */
export async function rollbackTransaction(connection: mysql.PoolConnection): Promise<void> {
  await connection.rollback();
  connection.release();
}

/**
 * Close database connection pool
 */
export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('Database connection pool closed');
  }
}

/**
 * Check if database is connected
 */
export function isConnected(): boolean {
  return pool !== null;
}

/**
 * Get database statistics
 */
export async function getDatabaseStats(): Promise<{
  totalConnections: number;
  activeConnections: number;
  queuedConnections: number;
}> {
  if (!pool) {
    throw new Error('Database not initialized');
  }

  return {
    totalConnections: pool.config.connectionLimit || 0,
    activeConnections: 0, // Not accessible in MySQL2
    queuedConnections: 0  // Not accessible in MySQL2
  };
}

// Database schema creation
export const CREATE_SCHEMA_SQL = `
-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS signall_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE signall_db;

-- Users table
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
);

-- Gestures table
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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_level (level),
    INDEX idx_letter (letter),
    INDEX idx_is_active (is_active)
);

-- User progress table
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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (gesture_id) REFERENCES gestures(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_gesture (user_id, gesture_id),
    INDEX idx_user_id (user_id),
    INDEX idx_level (level),
    INDEX idx_completed_at (completed_at)
);

-- Tutorial completion table
CREATE TABLE IF NOT EXISTS tutorial_completion (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    has_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP NULL,
    skipped_at TIMESTAMP NULL,
    tutorial_version VARCHAR(20) DEFAULT '1.0',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_tutorial (user_id),
    INDEX idx_user_id (user_id),
    INDEX idx_has_completed (has_completed)
);

-- User settings table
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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_settings (user_id),
    INDEX idx_user_id (user_id)
);

-- Session table for managing user sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    session_token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_session_token (session_token),
    INDEX idx_expires_at (expires_at)
);

-- Insert default admin user
INSERT IGNORE INTO users (id, username, email, password_hash, role, created_at) 
VALUES (
    'mgpx62pw8ssg8l02c7w',
    'adamn',
    'kuadamn@gmail.com',
    '$2b$10$rQZ8K9mN2pL3sT4uV5wX6yA7bC8dE9fG0hI1jK2lM3nO4pQ5rS6tU7vW8xY9zA',
    'admin',
    '2024-01-01 00:00:00'
);
`;

/**
 * Create database schema
 */
export async function createSchema(): Promise<void> {
  try {
    await executeQuery(CREATE_SCHEMA_SQL);
    console.log('Database schema created successfully');
  } catch (error) {
    console.error('Failed to create database schema:', error);
    throw error;
  }
}

/**
 * Check if database schema exists
 */
export async function checkSchemaExists(): Promise<boolean> {
  try {
    const result = await executeQuery(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = ? AND table_name = 'users'
    `, [defaultConfig.database]);
    
    return result[0].count > 0;
  } catch (error) {
    console.error('Failed to check schema existence:', error);
    return false;
  }
}

/**
 * Database health check
 */
export async function healthCheck(): Promise<{
  status: 'healthy' | 'unhealthy';
  message: string;
  details?: any;
}> {
  try {
    if (!pool) {
      return {
        status: 'unhealthy',
        message: 'Database not initialized'
      };
    }

    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();

    const stats = await getDatabaseStats();
    
    return {
      status: 'healthy',
      message: 'Database connection is healthy',
      details: stats
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      message: `Database health check failed: ${error}`,
      details: error
    };
  }
}
