import { NextRequest, NextResponse } from 'next/server';
import { getAllTasks, createTask } from '@/lib/tasks';

export async function GET() {
  try {
    const tasks = getAllTasks();
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newTask = createTask({
      title: body.title,
      description: body.description,
      priority: body.priority ?? 2,
      rail: body.rail ?? 'Systems',
      definition_of_done: body.definition_of_done,
      next_action: body.next_action,
      timebox_minutes: body.timebox_minutes ?? 30,
      status: body.status ?? 'Backlog',
      needs_approval: body.needs_approval ?? false,
      tags: body.tags ? JSON.stringify(body.tags) : undefined,
    });

    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
