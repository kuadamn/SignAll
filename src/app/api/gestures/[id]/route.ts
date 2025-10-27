import { NextRequest, NextResponse } from 'next/server';
import { getGestureById, updateGesture, deleteGesture } from '@/lib/gestureDatabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const gesture = await getGestureById(id);
    
    if (gesture) {
      return NextResponse.json({ success: true, gesture });
    } else {
      return NextResponse.json(
        { success: false, error: 'Gesture not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Get gesture API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updates = await request.json();
    const result = await updateGesture(id, updates);
    
    if (result) {
      return NextResponse.json({ success: true, gesture: result });
    } else {
      return NextResponse.json(
        { success: false, error: 'Gesture not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Update gesture API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = await deleteGesture(id);
    
    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json(
        { success: false, error: 'Gesture not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Delete gesture API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
