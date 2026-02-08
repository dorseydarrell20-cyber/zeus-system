import db from '../src/lib/db.js';

db.exec(`
  -- Drop existing tables for clean setup
  DROP TABLE IF EXISTS activity;
  DROP TABLE IF EXISTS tasks;

  -- Create tasks table
  CREATE TABLE tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    priority INTEGER DEFAULT 2,
    rail TEXT DEFAULT 'Systems',
    definition_of_done TEXT,
    next_action TEXT,
    timebox_minutes INTEGER DEFAULT 30,
    status TEXT DEFAULT 'Backlog',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    needs_approval BOOLEAN DEFAULT 0,
    tags TEXT
  );

  -- Create activity table
  CREATE TABLE activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER,
    action TEXT NOT NULL,
    summary TEXT,
    artifacts TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id)
  );

  -- Create indexes
  CREATE INDEX idx_tasks_status ON tasks(status);
  CREATE INDEX idx_tasks_priority ON tasks(priority);
  CREATE INDEX idx_activity_task_id ON activity(task_id);
  CREATE INDEX idx_activity_created_at ON activity(created_at DESC);
`);

console.log('Database setup complete!');
