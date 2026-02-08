import db from './db';

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: number;
  rail: string;
  definition_of_done?: string;
  next_action?: string;
  timebox_minutes: number;
  status: string;
  created_at: string;
  updated_at: string;
  needs_approval: boolean;
  tags?: string;
}

export interface Activity {
  id: number;
  task_id?: number;
  action: string;
  summary?: string;
  artifacts?: string;
  created_at: string;
}

export function getAllTasks(): Task[] {
  const stmt = db.prepare('SELECT * FROM tasks ORDER BY priority ASC, created_at DESC');
  return stmt.all() as Task[];
}

export function getTasksByStatus(status: string): Task[] {
  const stmt = db.prepare('SELECT * FROM tasks WHERE status = ? ORDER BY priority ASC, created_at DESC');
  return stmt.all(status) as Task[];
}

export function getTaskById(id: number): Task | undefined {
  const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  return stmt.get(id) as Task | undefined;
}

export function createTask(task: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Task {
  const stmt = db.prepare(`
    INSERT INTO tasks (title, description, priority, rail, definition_of_done, next_action, timebox_minutes, status, needs_approval, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    task.title,
    task.description || null,
    task.priority,
    task.rail,
    task.definition_of_done || null,
    task.next_action || null,
    task.timebox_minutes,
    task.status,
    task.needs_approval ? 1 : 0,
    task.tags || null
  );

  return getTaskById(result.lastInsertRowid as number)!;
}

export function updateTask(id: number, updates: Partial<Task>): Task | undefined {
  const fields: string[] = [];
  const values: unknown[] = [];

  Object.entries(updates).forEach(([key, value]) => {
    if (key !== 'id' && key !== 'created_at') {
      fields.push(`${key} = ?`);
      if (key === 'needs_approval') {
        values.push(value ? 1 : 0);
      } else {
        values.push(value);
      }
    }
  });

  if (fields.length === 0) return getTaskById(id);

  fields.push('updated_at = CURRENT_TIMESTAMP');
  const stmt = db.prepare(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`);
  stmt.run(...values, id);

  return getTaskById(id);
}

export function deleteTask(id: number): boolean {
  // Delete related activity first
  db.prepare('DELETE FROM activity WHERE task_id = ?').run(id);
  
  const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}

export function createBatchTasks(tasks: Array<Omit<Task, 'id' | 'created_at' | 'updated_at'>>): Task[] {
  const createdTasks: Task[] = [];
  
  const stmt = db.prepare(`
    INSERT INTO tasks (title, description, priority, rail, definition_of_done, next_action, timebox_minutes, status, needs_approval, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertMany = db.transaction((tasksToInsert) => {
    for (const task of tasksToInsert) {
      const result = stmt.run(
        task.title,
        task.description || null,
        task.priority,
        task.rail,
        task.definition_of_done || null,
        task.next_action || null,
        task.timebox_minutes,
        task.status,
        task.needs_approval ? 1 : 0,
        task.tags || null
      );
      createdTasks.push(getTaskById(result.lastInsertRowid as number)!);
    }
  });

  insertMany(tasks);
  return createdTasks;
}

export function logActivity(activity: Omit<Activity, 'id' | 'created_at'>): Activity {
  const stmt = db.prepare(`
    INSERT INTO activity (task_id, action, summary, artifacts)
    VALUES (?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    activity.task_id || null,
    activity.action,
    activity.summary || null,
    activity.artifacts || null
  );

  const stmt2 = db.prepare('SELECT * FROM activity WHERE id = ?');
  return stmt2.get(result.lastInsertRowid) as Activity;
}

export function getRecentActivity(limit = 25): Activity[] {
  const stmt = db.prepare(`
    SELECT a.*, t.title as task_title
    FROM activity a
    LEFT JOIN tasks t ON a.task_id = t.id
    ORDER BY a.created_at DESC
    LIMIT ?
  `);
  return stmt.all(limit) as Activity[];
}

export function getInProgressCount(): number {
  const stmt = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'In Progress'");
  const result = stmt.get() as { count: number };
  return result.count;
}

export function getCompletedTasksWithArtifacts(): Task[] {
  const stmt = db.prepare(`
    SELECT t.*, a.artifacts, a.summary
    FROM tasks t
    JOIN activity a ON t.id = a.task_id
    WHERE t.status = 'Done' AND a.action = 'completed'
    ORDER BY t.updated_at DESC
    LIMIT 25
  `);
  return stmt.all() as Task[];
}
