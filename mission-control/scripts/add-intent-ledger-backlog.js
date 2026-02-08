/**
 * Intent Ledger - Mission Control Backlog Entry
 * 
 * Run this AFTER Mission Control is running and database is set up.
 * 
 * Usage: node scripts/add-intent-ledger-backlog.js
 */

import db from '../src/lib/db.js';

const backlogEntry = {
  title: 'Intent Ledger MVP (Purchase Decision System)',
  description: `A lightweight system that forces honesty + clarity around purchases.

Core Features:
- Purchase intake with Why Stack (3 layers)
- Identity alignment scoring (6 dimensions)
- Opportunity cost view with 2 alternatives
- Zeus recommendation (Buy/Delay/Reconsider)
- Decision ledger with filters
- 14/30/90-day reality checks

Integration:
- Reality checks appear as tasks in Mission Control
- Click to open Intent Ledger for reflection

See: docs/intent-ledger-architecture.md for full spec

Build Date: 2026-02-04`,
  priority: 2,  // P2
  rail: 'Systems',
  definition_of_done: `1. Purchase intake form implemented
2. Ledger/history view implemented
3. Recommendation output implemented
4. Reality checks (14/30/90) implemented
5. Seed demo data
6. PR ready with README + test plan`,
  next_action: 'Review architecture notes and prepare for build on 2026-02-04',
  timebox_minutes: 480,  // 8 hours estimate
  status: 'Backlog',
  tags: JSON.stringify(['intent-ledger', 'purchase-decision', 'mvp', 'build-2026-02-04']),
};

const insert = db.prepare(`
  INSERT INTO tasks (title, description, priority, rail, definition_of_done, next_action, timebox_minutes, status, tags)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

try {
  const result = insert.run(
    backlogEntry.title,
    backlogEntry.description,
    backlogEntry.priority,
    backlogEntry.rail,
    backlogEntry.definition_of_done,
    backlogEntry.next_action,
    backlogEntry.timebox_minutes,
    backlogEntry.status,
    backlogEntry.tags
  );
  console.log(`✅ Added backlog entry: ${backlogEntry.title}`);
  console.log(`   ID: ${result.lastInsertRowid}`);
} catch (error) {
  console.error('Error adding backlog entry:', error.message);
}
