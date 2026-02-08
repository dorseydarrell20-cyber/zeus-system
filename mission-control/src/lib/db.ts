import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'mission-control.db');
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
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

  CREATE TABLE IF NOT EXISTS activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER,
    action TEXT NOT NULL,
    summary TEXT,
    artifacts TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id)
  );

  CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
  CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
  CREATE INDEX IF NOT EXISTS idx_activity_task_id ON activity(task_id);
  CREATE INDEX IF NOT EXISTS idx_activity_created_at ON activity(created_at DESC);
`);

export default db;
