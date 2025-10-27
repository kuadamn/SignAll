# MySQL Database Setup Guide

This guide will help you connect your SignAll application to a MySQL database for persistent user accounts and data storage.

## Prerequisites

1. **MySQL Server** - Install MySQL 8.0 or later
2. **Node.js** - Version 16 or later
3. **npm** - For package management

## Step 1: Install Required Packages

First, install the necessary npm packages for MySQL integration:

```bash
npm install mysql2 bcrypt uuid
npm install --save-dev @types/bcrypt @types/uuid
```

## Step 2: Database Setup

### Option A: Using the Initialization Script (Recommended)

1. **Create the initialization script** (already created in `scripts/init-database.js`)

2. **Set up environment variables** - Create a `.env` file in your project root:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=signall_db
DB_CONNECTION_LIMIT=10
DB_ACQUIRE_TIMEOUT=60000
DB_TIMEOUT=60000

# Application Configuration
NODE_ENV=development
PORT=3000

# Security Configuration
JWT_SECRET=your_jwt_secret_key_here
SESSION_SECRET=your_session_secret_here
```

3. **Run the initialization script**:

```bash
node scripts/init-database.js
```

### Option B: Manual Database Setup

1. **Connect to MySQL**:
```bash
mysql -u root -p
```

2. **Create the database**:
```sql
CREATE DATABASE signall_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE signall_db;
```

3. **Create tables** (run the SQL from `src/lib/database.ts` CREATE_SCHEMA_SQL)

## Step 3: Update Your Application

### 1. Update Package.json

Add the database initialization script to your `package.json`:

```json
{
  "scripts": {
    "init-db": "node scripts/init-database.js",
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

### 2. Create Database Initialization Component

Create `src/lib/db-init.ts`:

```typescript
import { initializeDatabase, createSchema, checkSchemaExists } from './database';

export async function initializeAppDatabase() {
  try {
    console.log('Initializing database...');
    
    // Initialize connection pool
    await initializeDatabase();
    
    // Check if schema exists, create if not
    const schemaExists = await checkSchemaExists();
    if (!schemaExists) {
      console.log('Creating database schema...');
      await createSchema();
    }
    
    console.log('Database initialization complete');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
}
```

### 3. Update Your Main App

Update `src/app/page.tsx` to initialize the database:

```typescript
import { initializeAppDatabase } from '@/lib/db-init';

// In your useEffect or app initialization
useEffect(() => {
  const initApp = async () => {
    try {
      // Initialize database first
      await initializeAppDatabase();
      
      // Then initialize default gestures
      autoInitializeDefaultGestures();
      
      // Rest of your app initialization...
    } catch (error) {
      console.error('App initialization failed:', error);
    }
  };
  
  initApp();
}, []);
```

### 4. Switch to MySQL Authentication

Update your authentication imports in components that use auth:

```typescript
// Replace this:
import { registerUser, loginUser, getUserById } from '@/lib/auth';

// With this:
import { registerUser, loginUser, getUserById } from '@/lib/auth-mysql';
```

## Step 4: Database Schema

The database includes the following tables:

### Users Table
- `id` - Unique user identifier
- `username` - User's chosen username
- `email` - User's email address
- `password_hash` - Bcrypt hashed password
- `role` - User role (user/admin)
- `created_at` - Account creation timestamp
- `updated_at` - Last update timestamp
- `last_login` - Last login timestamp
- `is_active` - Account status
- `profile_data` - JSON field for additional user data

### Gestures Table
- `id` - Unique gesture identifier
- `user_id` - Foreign key to users table
- `level` - Learning level
- `letter` - Gesture letter/character
- `word` - Associated word
- `description` - Gesture description
- `landmarks` - JSON field for hand landmark data
- `hand` - Hand preference (left/right/both)
- `is_active` - Gesture status
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### User Progress Table
- `id` - Unique progress identifier
- `user_id` - Foreign key to users table
- `level` - Learning level
- `gesture_id` - Foreign key to gestures table
- `attempts` - Total attempts
- `successful_attempts` - Successful attempts
- `best_score` - Best score achieved
- `last_attempt` - Last attempt timestamp
- `completed_at` - Completion timestamp

### Tutorial Completion Table
- `id` - Unique tutorial record identifier
- `user_id` - Foreign key to users table
- `has_completed` - Completion status
- `completed_at` - Completion timestamp
- `skipped_at` - Skip timestamp
- `tutorial_version` - Tutorial version

### User Settings Table
- `id` - Unique settings identifier
- `user_id` - Foreign key to users table
- `language` - User's preferred language
- `theme` - UI theme preference
- `camera_settings` - JSON field for camera preferences
- `notification_settings` - JSON field for notification preferences
- `accessibility_settings` - JSON field for accessibility preferences

## Step 5: Testing the Connection

### 1. Test Database Connection

Create a test script `test-db.js`:

```javascript
const { initializeDatabase, healthCheck } = require('./src/lib/database');

async function testConnection() {
  try {
    await initializeDatabase();
    const health = await healthCheck();
    console.log('Database health:', health);
  } catch (error) {
    console.error('Connection test failed:', error);
  }
}

testConnection();
```

### 2. Test Authentication

Try registering a new user and logging in to verify the MySQL integration works.

## Step 6: Production Considerations

### 1. Environment Variables

For production, use environment variables for all sensitive data:

```env
DB_HOST=your-production-db-host
DB_USER=your-production-db-user
DB_PASSWORD=your-secure-password
DB_NAME=signall_production
```

### 2. Connection Pooling

The database configuration includes connection pooling for better performance:

```typescript
const config = {
  connectionLimit: 10,        // Maximum connections
  acquireTimeout: 60000,      // Connection timeout
  timeout: 60000,            // Query timeout
  waitForConnections: true,   // Wait for available connections
  queueLimit: 0              // No limit on queued requests
};
```

### 3. Security

- Use strong passwords for database users
- Enable SSL connections in production
- Regularly backup your database
- Monitor database performance and logs

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Check if MySQL server is running
   - Verify host and port settings
   - Check firewall settings

2. **Authentication Failed**
   - Verify username and password
   - Check user permissions
   - Ensure user has access to the database

3. **Schema Creation Failed**
   - Check user has CREATE privileges
   - Verify database name doesn't conflict
   - Check for existing tables

4. **Performance Issues**
   - Monitor connection pool usage
   - Check for long-running queries
   - Optimize database indexes

### Debug Commands

```bash
# Check MySQL status
sudo systemctl status mysql

# Connect to MySQL
mysql -u root -p

# Show databases
SHOW DATABASES;

# Show tables
USE signall_db;
SHOW TABLES;

# Check table structure
DESCRIBE users;
```

## Migration from LocalStorage

If you have existing users in localStorage, you can create a migration script:

```javascript
// migration-script.js
const { registerUser } = require('./src/lib/auth-mysql');

async function migrateUsers() {
  // Read existing users from localStorage
  const existingUsers = JSON.parse(localStorage.getItem('SignAll-users') || '[]');
  
  for (const user of existingUsers) {
    try {
      await registerUser(user.username, user.email, 'defaultPassword123');
      console.log(`Migrated user: ${user.username}`);
    } catch (error) {
      console.error(`Failed to migrate user ${user.username}:`, error);
    }
  }
}
```

## Support

For issues or questions:
1. Check the MySQL error logs
2. Verify your database configuration
3. Test the connection manually
4. Check the application console for errors

The MySQL integration provides a robust, scalable foundation for your SignAll application with proper user management, data persistence, and performance optimization.

