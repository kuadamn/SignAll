// Database Initialization for SignAll Application
// This module handles database setup and initialization

import { initializeDatabase, createSchema, checkSchemaExists, healthCheck } from './database';

/**
 * Initialize the application database
 * This should be called when the application starts
 */
export async function initializeAppDatabase(): Promise<void> {
  try {
    console.log('🚀 Initializing SignAll database...');
    
    // Initialize database connection pool
    await initializeDatabase();
    console.log('✅ Database connection pool initialized');
    
    // Check if schema exists
    const schemaExists = await checkSchemaExists();
    if (!schemaExists) {
      console.log('📋 Creating database schema...');
      await createSchema();
      console.log('✅ Database schema created successfully');
    } else {
      console.log('✅ Database schema already exists');
    }
    
    // Perform health check
    const health = await healthCheck();
    if (health.status === 'healthy') {
      console.log('✅ Database health check passed');
    } else {
      console.warn('⚠️ Database health check failed:', health.message);
    }
    
    console.log('🎉 Database initialization completed successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw new Error(`Database initialization failed: ${error}`);
  }
}

/**
 * Check if database is ready
 */
export async function isDatabaseReady(): Promise<boolean> {
  try {
    const health = await healthCheck();
    return health.status === 'healthy';
  } catch (error) {
    console.error('Database readiness check failed:', error);
    return false;
  }
}

/**
 * Get database status information
 */
export async function getDatabaseStatus(): Promise<{
  isReady: boolean;
  health: any;
  schemaExists: boolean;
}> {
  try {
    const [health, schemaExists] = await Promise.all([
      healthCheck(),
      checkSchemaExists()
    ]);
    
    return {
      isReady: health.status === 'healthy',
      health,
      schemaExists
    };
  } catch (error) {
    console.error('Failed to get database status:', error);
    return {
      isReady: false,
      health: { status: 'unhealthy', message: error },
      schemaExists: false
    };
  }
}

