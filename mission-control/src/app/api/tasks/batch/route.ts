import { NextRequest, NextResponse } from 'next/server';
import { createBatchTasks } from '@/lib/tasks';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tasks } = body;

    if (!Array.isArray(tasks) || tasks.length === 0) {
      return NextResponse.json({ error: 'Tasks array is required' }, { status: 400 });
    }

    const createdTasks = createBatchTasks(tasks.map((t: Record<string, unknown>) => ({
      title: t.title,
      description: t.description,
      priority: t.priority ?? 2,
      rail: t.rail ?? 'Systems',
      definition_of_done: t.definition_of_done,
      next_action: t.next_action,
      timebox_minutes: t.timebox_minutes ?? 30,
      status: t.status ?? 'Backlog',
      needs_approval: t.needs_approval ?? false,
      tags: t.tags ? JSON.stringify(t.tags) : undefined,
    })));

    return NextResponse.json(createdTasks, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create batch tasks' }, { status: 500 });
  }
}
