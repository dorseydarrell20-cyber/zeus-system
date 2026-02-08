import { NextResponse } from 'next/server';
import { getRecentActivity, getInProgressCount } from '@/lib/tasks';

export async function GET() {
  try {
    const activity = getRecentActivity(25);
    const inProgressCount = getInProgressCount();
    
    return NextResponse.json({
      activity,
      inProgressCount,
      wipLimit: 3,
      isOverLimit: inProgressCount > 3,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 });
  }
}
