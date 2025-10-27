// MySQL-based Authentication System
// This module provides database-backed authentication using MySQL

import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { executeQuery, executeSingleQuery, beginTransaction, commitTransaction, rollbackTransaction } from './database';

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

export interface AuthResult {
  success: boolean;
  user?: User;
  error?: string;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

// Password hashing configuration
const SALT_ROUNDS = 12;

/**
 * Hash a password using bcrypt
 */
async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify a password against a hash
 */
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate a unique user ID
 */
function generateUserId(): string {
  return uuidv4();
}

/**
 * Check if email already exists
 */
export async function emailExists(email: string): Promise<boolean> {
  try {
    const result = await executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE email = ? AND is_active = TRUE',
      [email.toLowerCase()]
    );
    return result[0].count > 0;
  } catch (error) {
    console.error('Error checking email existence:', error);
    return false;
  }
}

/**
 * Check if username already exists
 */
export async function usernameExists(username: string): Promise<boolean> {
  try {
    const result = await executeQuery(
      'SELECT COUNT(*) as count FROM users WHERE username = ? AND is_active = TRUE',
      [username.toLowerCase()]
    );
    return result[0].count > 0;
  } catch (error) {
    console.error('Error checking username existence:', error);
    return false;
  }
}

/**
 * Register a new user
 */
export async function registerUser(
  username: string, 
  email: string, 
  password: string
): Promise<AuthResult> {
  const connection = await beginTransaction();
  
  try {
    // Validate input
    if (!username.trim() || !email.trim() || !password.trim()) {
      await rollbackTransaction(connection);
      return { success: false, error: 'All fields are required' };
    }

    if (password.length < 6) {
      await rollbackTransaction(connection);
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    if (username.length < 3) {
      await rollbackTransaction(connection);
      return { success: false, error: 'Username must be at least 3 characters' };
    }

    // Check if email already exists
    if (await emailExists(email)) {
      await rollbackTransaction(connection);
      return { success: false, error: 'An account with this email already exists' };
    }

    // Check if username already exists
    if (await usernameExists(username)) {
      await rollbackTransaction(connection);
      return { success: false, error: 'This username is already taken' };
    }

    // Create new user
    const userId = generateUserId();
    const passwordHash = await hashPassword(password);
    const now = new Date();

    await connection.execute(
      `INSERT INTO users (id, username, email, password_hash, role, created_at, updated_at, is_active) 
       VALUES (?, ?, ?, ?, 'user', ?, ?, TRUE)`,
      [userId, username.trim(), email.toLowerCase().trim(), passwordHash, now, now]
    );

    // Create default user settings
    await connection.execute(
      `INSERT INTO user_settings (id, user_id, language, theme, created_at, updated_at) 
       VALUES (?, ?, 'en', 'light', ?, ?)`,
      [uuidv4(), userId, now, now]
    );

    // Create tutorial completion record
    await connection.execute(
      `INSERT INTO tutorial_completion (id, user_id, has_completed, created_at, updated_at) 
       VALUES (?, ?, FALSE, ?, ?)`,
      [uuidv4(), userId, now, now]
    );

    await commitTransaction(connection);

    // Return user without password
    const newUser: User = {
      id: userId,
      username: username.trim(),
      email: email.toLowerCase().trim(),
      role: 'user',
      createdAt: now,
      updatedAt: now,
      isActive: true
    };

    return { success: true, user: newUser };
  } catch (error) {
    await rollbackTransaction(connection);
    console.error('Registration error:', error);
    return { success: false, error: 'Registration failed. Please try again.' };
  }
}

/**
 * Login user
 */
export async function loginUser(email: string, password: string): Promise<AuthResult> {
  try {
    // Validate input
    if (!email.trim() || !password.trim()) {
      return { success: false, error: 'Email and password are required' };
    }

    // Find user by email
    const result = await executeQuery(
      `SELECT id, username, email, password_hash, role, created_at, updated_at, 
              last_login, is_active, profile_data 
       FROM users 
       WHERE email = ? AND is_active = TRUE`,
      [email.toLowerCase()]
    );

    if (result.length === 0) {
      return { success: false, error: 'No account found with this email address' };
    }

    const userData = result[0];

    // Verify password
    const isValidPassword = await verifyPassword(password, userData.password_hash);
    if (!isValidPassword) {
      return { success: false, error: 'Invalid password' };
    }

    // Update last login
    await executeSingleQuery(
      'UPDATE users SET last_login = ? WHERE id = ?',
      [new Date(), userData.id]
    );

    // Return user without password
    const user: User = {
      id: userData.id,
      username: userData.username,
      email: userData.email,
      role: userData.role,
      createdAt: userData.created_at,
      updatedAt: userData.updated_at,
      lastLogin: userData.last_login,
      isActive: userData.is_active,
      profileData: userData.profile_data ? JSON.parse(userData.profile_data) : null
    };

    return { success: true, user };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'Login failed. Please try again.' };
  }
}

/**
 * Get user by ID
 */
export async function getUserById(id: string): Promise<AuthResult> {
  try {
    const result = await executeQuery(
      `SELECT id, username, email, role, created_at, updated_at, 
              last_login, is_active, profile_data 
       FROM users 
       WHERE id = ? AND is_active = TRUE`,
      [id]
    );

    if (result.length === 0) {
      return { success: false, error: 'User not found' };
    }

    const userData = result[0];
    const user: User = {
      id: userData.id,
      username: userData.username,
      email: userData.email,
      role: userData.role,
      createdAt: userData.created_at,
      updatedAt: userData.updated_at,
      lastLogin: userData.last_login,
      isActive: userData.is_active,
      profileData: userData.profile_data ? JSON.parse(userData.profile_data) : null
    };

    return { success: true, user };
  } catch (error) {
    console.error('Get user by ID error:', error);
    return { success: false, error: 'Failed to retrieve user data' };
  }
}

/**
 * Update user profile
 */
export async function updateUser(
  id: string, 
  updates: Partial<Pick<User, 'username' | 'email' | 'profileData'>>
): Promise<AuthResult> {
  const connection = await beginTransaction();
  
  try {
    // Check if user exists
    const existingUser = await getUserById(id);
    if (!existingUser.success || !existingUser.user) {
      await rollbackTransaction(connection);
      return { success: false, error: 'User not found' };
    }

    // Check if email is being changed and if it already exists
    if (updates.email && updates.email !== existingUser.user.email) {
      if (await emailExists(updates.email)) {
        await rollbackTransaction(connection);
        return { success: false, error: 'An account with this email already exists' };
      }
    }

    // Check if username is being changed and if it already exists
    if (updates.username && updates.username !== existingUser.user.username) {
      if (await usernameExists(updates.username)) {
        await rollbackTransaction(connection);
        return { success: false, error: 'This username is already taken' };
      }
    }

    // Build update query
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (updates.username) {
      updateFields.push('username = ?');
      updateValues.push(updates.username.trim());
    }

    if (updates.email) {
      updateFields.push('email = ?');
      updateValues.push(updates.email.toLowerCase().trim());
    }

    if (updates.profileData !== undefined) {
      updateFields.push('profile_data = ?');
      updateValues.push(JSON.stringify(updates.profileData));
    }

    if (updateFields.length === 0) {
      await rollbackTransaction(connection);
      return { success: false, error: 'No valid updates provided' };
    }

    updateFields.push('updated_at = ?');
    updateValues.push(new Date());
    updateValues.push(id);

    await connection.execute(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    await commitTransaction(connection);

    // Return updated user
    const updatedUser = await getUserById(id);
    return updatedUser;
  } catch (error) {
    await rollbackTransaction(connection);
    console.error('Update user error:', error);
    return { success: false, error: 'Failed to update user profile' };
  }
}

/**
 * Delete user account (soft delete)
 */
export async function deleteUser(id: string): Promise<AuthResult> {
  const connection = await beginTransaction();
  
  try {
    // Check if user exists
    const existingUser = await getUserById(id);
    if (!existingUser.success || !existingUser.user) {
      await rollbackTransaction(connection);
      return { success: false, error: 'User not found' };
    }

    // Soft delete user
    await connection.execute(
      'UPDATE users SET is_active = FALSE, updated_at = ? WHERE id = ?',
      [new Date(), id]
    );

    await commitTransaction(connection);
    return { success: true };
  } catch (error) {
    await rollbackTransaction(connection);
    console.error('Delete user error:', error);
    return { success: false, error: 'Failed to delete user account' };
  }
}

/**
 * Check if user is admin
 */
export async function isAdmin(userId: string): Promise<boolean> {
  try {
    const result = await executeQuery(
      'SELECT role FROM users WHERE id = ? AND is_active = TRUE',
      [userId]
    );
    
    return result.length > 0 && result[0].role === 'admin';
  } catch (error) {
    console.error('Check admin error:', error);
    return false;
  }
}

/**
 * Get all users (for admin purposes)
 */
export async function getAllUsers(): Promise<User[]> {
  try {
    const result = await executeQuery(
      `SELECT id, username, email, role, created_at, updated_at, 
              last_login, is_active, profile_data 
       FROM users 
       WHERE is_active = TRUE 
       ORDER BY created_at DESC`
    );

    return result.map((userData: any) => ({
      id: userData.id,
      username: userData.username,
      email: userData.email,
      role: userData.role,
      createdAt: userData.created_at,
      updatedAt: userData.updated_at,
      lastLogin: userData.last_login,
      isActive: userData.is_active,
      profileData: userData.profile_data ? JSON.parse(userData.profile_data) : null
    }));
  } catch (error) {
    console.error('Get all users error:', error);
    return [];
  }
}

/**
 * Change user password
 */
export async function changePassword(
  userId: string, 
  currentPassword: string, 
  newPassword: string
): Promise<AuthResult> {
  const connection = await beginTransaction();
  
  try {
    // Get current password hash
    const result = await executeQuery<{password_hash: string}>(
      'SELECT password_hash FROM users WHERE id = ? AND is_active = TRUE',
      [userId]
    );

    if (result.length === 0) {
      await rollbackTransaction(connection);
      return { success: false, error: 'User not found' };
    }

    const currentHash = result[0].password_hash;

    // Verify current password
    const isValidPassword = await verifyPassword(currentPassword, currentHash);
    if (!isValidPassword) {
      await rollbackTransaction(connection);
      return { success: false, error: 'Current password is incorrect' };
    }

    // Validate new password
    if (newPassword.length < 6) {
      await rollbackTransaction(connection);
      return { success: false, error: 'New password must be at least 6 characters' };
    }

    // Hash new password
    const newPasswordHash = await hashPassword(newPassword);

    // Update password
    await connection.execute(
      'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?',
      [newPasswordHash, new Date(), userId]
    );

    await commitTransaction(connection);
    return { success: true };
  } catch (error) {
    await rollbackTransaction(connection);
    console.error('Change password error:', error);
    return { success: false, error: 'Failed to change password' };
  }
}

/**
 * Get user statistics (for admin dashboard)
 */
export async function getUserStats(): Promise<{
  totalUsers: number;
  activeUsers: number;
  adminUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
}> {
  try {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [totalResult, activeResult, adminResult, todayResult, weekResult, monthResult] = await Promise.all([
      executeQuery('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE'),
      executeQuery('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE AND last_login >= ?', [weekAgo]),
      executeQuery('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE AND role = "admin"'),
      executeQuery('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE AND created_at >= ?', [today]),
      executeQuery('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE AND created_at >= ?', [weekAgo]),
      executeQuery('SELECT COUNT(*) as count FROM users WHERE is_active = TRUE AND created_at >= ?', [monthAgo])
    ]);

    return {
      totalUsers: totalResult[0].count,
      activeUsers: activeResult[0].count,
      adminUsers: adminResult[0].count,
      newUsersToday: todayResult[0].count,
      newUsersThisWeek: weekResult[0].count,
      newUsersThisMonth: monthResult[0].count
    };
  } catch (error) {
    console.error('Get user stats error:', error);
    return {
      totalUsers: 0,
      activeUsers: 0,
      adminUsers: 0,
      newUsersToday: 0,
      newUsersThisWeek: 0,
      newUsersThisMonth: 0
    };
  }
}
