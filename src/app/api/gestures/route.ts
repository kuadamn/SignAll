import { NextRequest, NextResponse } from 'next/server';
import { getGesturesByLevel, saveGesture, getAllGestures } from '@/lib/gestureDatabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const level = searchParams.get('level');
    const all = searchParams.get('all');

    if (all === 'true') {
      // Get all gestures for admin
      const gestures = await getAllGestures();
      return NextResponse.json({ success: true, gestures });
    } else if (level) {
      // Get gestures for specific level
      const gestures = await getGesturesByLevel(parseInt(level));
      return NextResponse.json({ success: true, gestures });
    } else {
      return NextResponse.json(
        { success: false, error: 'Level parameter is required' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Get gestures API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const gestureData = await request.json();

    if (!gestureData.level || !gestureData.letter || !gestureData.createdBy) {
      return NextResponse.json(
        { success: false, error: 'Required fields missing' },
        { status: 400 }
      );
    }

    const result = await saveGesture(gestureData);
    return NextResponse.json({ success: true, gesture: result });
  } catch (error) {
    console.error('Save gesture API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

