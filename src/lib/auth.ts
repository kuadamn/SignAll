// MySQL-based authentication system
import bcrypt from 'bcryptjs';
import { executeQuery, executeSingleQuery, initializeDatabase } from './database';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  isActive: boolean;
  profileData?: any;
}

interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
}

// Initialize database on module load
let dbInitialized = false;
async function ensureDatabaseInitialized() {
  if (!dbInitialized) {
    try {
      await initializeDatabase();
      dbInitialized = true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }
}

// Secure password hashing using bcrypt
async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

// Verify password using bcrypt
async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword);
}

// Generate unique ID
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Check if email already exists
export async function emailExists(email: string): Promise<boolean> {
  await ensureDatabaseInitialized();
  try {
    const result = await executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE email = ?',
      [email.toLowerCase()]
    );
    return result[0].count > 0;
  } catch (error) {
    console.error('Error checking email existence:', error);
    return false;
  }
}

// Register a new user
export async function registerUser(username: string, email: string, password: string): Promise<AuthResult> {
  try {
    await ensureDatabaseInitialized();

    // Validate input
    if (!username.trim() || !email.trim() || !password.trim()) {
      return { success: false, error: 'All fields are required' };
    }

    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    if (username.length < 3) {
      return { success: false, error: 'Username must be at least 3 characters' };
    }

    // Check if email already exists
    if (await emailExists(email)) {
      return { success: false, error: 'An account with this email already exists' };
    }

    // Check if username already exists
    const usernameResult = await executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE username = ?',
      [username.toLowerCase()]
    );
    if (usernameResult[0].count > 0) {
      return { success: false, error: 'This username is already taken' };
    }

    // Create new user
    const userId = generateId();
    const hashedPassword = await hashPassword(password);
    
    await executeSingleQuery(
      `INSERT INTO users (id, username, email, password_hash, role, created_at, updated_at, is_active) 
       VALUES (?, ?, ?, ?, 'user', NOW(), NOW(), TRUE)`,
      [userId, username.trim(), email.toLowerCase().trim(), hashedPassword]
    );

    // Get the created user
    const userResult = await executeQuery(
      'SELECT id, username, email, role, created_at, updated_at, last_login, is_active, profile_data FROM users WHERE id = ?',
      [userId]
    );

    if (userResult.length === 0) {
      return { success: false, error: 'Failed to create user account' };
    }

    const user = userResult[0];
    return { 
      success: true, 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
        lastLogin: user.last_login ? new Date(user.last_login) : undefined,
        isActive: user.is_active,
        profileData: user.profile_data ? JSON.parse(user.profile_data) : undefined
      }
    };
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: 'Registration failed. Please try again.' };
  }
}

// Login user
export async function loginUser(email: string, password: string): Promise<AuthResult> {
  try {
    await ensureDatabaseInitialized();

    // Validate input
    if (!email.trim() || !password.trim()) {
      return { success: false, error: 'Email and password are required' };
    }

    // Find user by email
    const userResult = await executeQuery(
      'SELECT id, username, email, password_hash, role, created_at, updated_at, last_login, is_active, profile_data FROM users WHERE email = ? AND is_active = TRUE',
      [email.toLowerCase()]
    );
    
    if (userResult.length === 0) {
      return { success: false, error: 'No account found with this email address' };
    }

    const user = userResult[0];

    // Check password
    const isValidPassword = await verifyPassword(password, user.password_hash);
    if (!isValidPassword) {
      return { success: false, error: 'Invalid password' };
    }

    // Update last login
    await executeSingleQuery(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    return { 
      success: true, 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
        lastLogin: new Date(),
        isActive: user.is_active,
        profileData: user.profile_data ? JSON.parse(user.profile_data) : undefined
      }
    };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'Login failed. Please try again.' };
  }
}

// Get user by ID (for session validation)
export async function getUserById(id: string): Promise<AuthResult> {
  try {
    await ensureDatabaseInitialized();

    const userResult = await executeQuery(
      'SELECT id, username, email, role, created_at, updated_at, last_login, is_active, profile_data FROM users WHERE id = ? AND is_active = TRUE',
      [id]
    );
    
    if (userResult.length === 0) {
      return { success: false, error: 'User not found' };
    }

    const user = userResult[0];
    return { 
      success: true, 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
        lastLogin: user.last_login ? new Date(user.last_login) : undefined,
        isActive: user.is_active,
        profileData: user.profile_data ? JSON.parse(user.profile_data) : undefined
      }
    };
  } catch (error) {
    console.error('Get user by ID error:', error);
    return { success: false, error: 'Failed to retrieve user data' };
  }
}

// Update user profile
export async function updateUser(id: string, updates: Partial<Pick<User, 'username' | 'email'>>): Promise<AuthResult> {
  try {
    await ensureDatabaseInitialized();

    // Check if user exists
    const existingUser = await executeQuery(
      'SELECT username, email FROM users WHERE id = ?',
      [id]
    );
    
    if (existingUser.length === 0) {
      return { success: false, error: 'User not found' };
    }

    const currentUser = existingUser[0];

    // Check if email is being changed and if it already exists
    if (updates.email && updates.email !== currentUser.email) {
      if (await emailExists(updates.email)) {
        return { success: false, error: 'An account with this email already exists' };
      }
    }

    // Check if username is being changed and if it already exists
    if (updates.username && updates.username !== currentUser.username) {
      const usernameResult = await executeQuery(
        'SELECT COUNT(*) as count FROM users WHERE username = ? AND id != ?',
        [updates.username.toLowerCase(), id]
      );
      if (usernameResult[0].count > 0) {
        return { success: false, error: 'This username is already taken' };
      }
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (updates.username) {
      updateFields.push('username = ?');
      updateValues.push(updates.username.trim());
    }

    if (updates.email) {
      updateFields.push('email = ?');
      updateValues.push(updates.email.toLowerCase().trim());
    }

    if (updateFields.length === 0) {
      return { success: false, error: 'No valid fields to update' };
    }

    updateFields.push('updated_at = NOW()');
    updateValues.push(id);

    await executeSingleQuery(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated user
    const userResult = await executeQuery(
      'SELECT id, username, email, role, created_at, updated_at, last_login, is_active, profile_data FROM users WHERE id = ?',
      [id]
    );

    const user = userResult[0];
    return { 
      success: true, 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
        lastLogin: user.last_login ? new Date(user.last_login) : undefined,
        isActive: user.is_active,
        profileData: user.profile_data ? JSON.parse(user.profile_data) : undefined
      }
    };
  } catch (error) {
    console.error('Update user error:', error);
    return { success: false, error: 'Failed to update user profile' };
  }
}

// Delete user account
export async function deleteUser(id: string): Promise<AuthResult> {
  try {
    await ensureDatabaseInitialized();

    // Check if user exists
    const userResult = await executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE id = ?',
      [id]
    );
    
    if (userResult[0].count === 0) {
      return { success: false, error: 'User not found' };
    }

    // Soft delete by setting is_active to false
    await executeSingleQuery(
      'UPDATE users SET is_active = FALSE, updated_at = NOW() WHERE id = ?',
      [id]
    );

    return { success: true };
  } catch (error) {
    console.error('Delete user error:', error);
    return { success: false, error: 'Failed to delete user account' };
  }
}

// Check if user is admin
export async function isAdmin(userId: string): Promise<boolean> {
  try {
    await ensureDatabaseInitialized();
    
    const userResult = await executeQuery(
      'SELECT role FROM users WHERE id = ? AND is_active = TRUE',
      [userId]
    );
    
    return userResult.length > 0 && userResult[0].role === 'admin';
  } catch (error) {
    console.error('Check admin error:', error);
    return false;
  }
}

// Get all users (for admin purposes)
export async function getAllUsers(): Promise<User[]> {
  try {
    await ensureDatabaseInitialized();
    
    const usersResult = await executeQuery(
      'SELECT id, username, email, role, created_at, updated_at, last_login, is_active, profile_data FROM users WHERE is_active = TRUE ORDER BY created_at DESC'
    );
    
    return usersResult.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      createdAt: new Date(user.created_at),
      updatedAt: new Date(user.updated_at),
      lastLogin: user.last_login ? new Date(user.last_login) : undefined,
      isActive: user.is_active,
      profileData: user.profile_data ? JSON.parse(user.profile_data) : undefined
    }));
  } catch (error) {
    console.error('Get all users error:', error);
    return [];
  }
}
