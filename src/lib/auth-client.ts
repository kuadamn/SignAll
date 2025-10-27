// Client-side authentication service that uses API routes
// This replaces the direct MySQL imports in client components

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

// Login user
export async function loginUser(email: string, password: string): Promise<AuthResult> {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: 'Network error. Please try again.' };
  }
}

// Register user
export async function registerUser(username: string, email: string, password: string): Promise<AuthResult> {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, password }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: 'Network error. Please try again.' };
  }
}

// Get user by ID
export async function getUserById(id: string): Promise<AuthResult> {
  try {
    const response = await fetch(`/api/auth/user?id=${encodeURIComponent(id)}`);
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Get user error:', error);
    return { success: false, error: 'Network error. Please try again.' };
  }
}

// Check if user is admin
export async function isAdmin(userId: string): Promise<boolean> {
  try {
    console.log('isAdmin: Checking user ID:', userId);
    const result = await getUserById(userId);
    console.log('isAdmin: getUserById result:', result);
    const isAdminResult = result.success && result.user?.role === 'admin';
    console.log('isAdmin: Final result:', isAdminResult);
    return isAdminResult;
  } catch (error) {
    console.error('Check admin error:', error);
    return false;
  }
}

// Get all users (for admin purposes)
export async function getAllUsers(): Promise<User[]> {
  try {
    const response = await fetch('/api/auth/users');
    const result = await response.json();
    return result.success ? result.users : [];
  } catch (error) {
    console.error('Get all users error:', error);
    return [];
  }
}

