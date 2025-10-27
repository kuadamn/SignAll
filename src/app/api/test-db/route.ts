import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    console.log('Testing database connection...');
    
    // Test database connection
    const result = await executeQuery('SELECT COUNT(*) as count FROM users');
    
    console.log('Database query successful:', result);
    
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      userCount: result[0]?.count || 0
    });
    
  } catch (error) {
    console.error('Database test error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}


