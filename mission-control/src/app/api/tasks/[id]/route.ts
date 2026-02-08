import { NextRequest, NextResponse } from 'next/server';
import { getAllTasks, updateTask, deleteTask, createBatchTasks, logActivity } from '@/lib/tasks';

export async function GET() {
  try {
    const tasks = getAllTasks();
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Handle status change for activity logging
    const existingTask = await import('@/lib/tasks').then(m => m.getTaskById(id));
    if (existingTask && updates.status && updates.status !== existingTask.status) {
      if (updates.status === 'In Progress') {
        logActivity({
          task_id: id,
          action: 'started',
          summary: `Started: ${existingTask.title}`,
        });
      } else if (updates.status === 'Done') {
        logActivity({
          task_id: id,
          action: 'completed',
          summary: `Completed: ${existingTask.title}`,
          artifacts: updates.artifacts ? JSON.stringify(updates.artifacts) : null,
        });
      } else if (updates.status === 'Blocked') {
        logActivity({
          task_id: id,
          action: 'blocked',
          summary: `Blocked: ${existingTask.title}`,
        });
      }
    }

    // Handle blocked status
    if (updates.status === 'Blocked') {
      updates.needs_approval = true;
    }

    // Handle tags
    if (updates.tags && Array.isArray(updates.tags)) {
      updates.tags = JSON.stringify(updates.tags);
    }

    const updated = updateTask(id, updates);
    
    if (!updated) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 });
    }

    const deleted = deleteTask(parseInt(id));
    
    if (!deleted) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
