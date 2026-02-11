/**
 * Notion Tasks Sync Script
 * Auto-syncs tasks to Notion from various sources
 * 
 * Usage: node sync.js [--dry-run]
 */

import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Notion client (simplified - use full SDK in production)
const NOTION_API_KEY = process.env.NOTION_API_KEY || process.env.NOTION_INTEGRATION_TOKEN;
const DATABASE_ID = process.env.NOTION_TASKS_DATABASE_ID;

// Sources to sync from
const SOURCES = [
  { name: 'Tasks from file', path: 'NOTION_TASKS.md', parser: parseMarkdownTasks },
  { name: 'Pipeline leads', path: 'LEADS_PIPELINE.md', parser: parsePipelineTasks }
];

const DRY_RUN = process.argv.includes('--dry-run');

async function syncTasks() {
  console.log(`\n🤖 Notion Tasks Sync${DRY_RUN ? ' [DRY RUN]' : ''}`);
  console.log('='.repeat(50));
  
  for (const source of SOURCES) {
    if (!fs.existsSync(source.path)) {
      console.log(`⚠️  Skipping ${source.path} - not found`);
      continue;
    }
    
    console.log(`\n📄 Processing: ${source.path}`);
    const content = fs.readFileSync(source.path, 'utf-8');
    const tasks = source.parser(content);
    
    console.log(`   Found ${tasks.length} tasks`);
    
    for (const task of tasks) {
      if (DRY_RUN) {
        console.log(`   [DRY] Would create: ${task.title}`);
      } else {
        await createNotionTask(task);
        console.log(`   ✅ Created: ${task.title}`);
      }
    }
  }
  
  console.log('\n✨ Sync complete');
}

function parseMarkdownTasks(content) {
  // Simple parser for NOTION_TASKS.md format
  const tasks = [];
  const taskRegex = /id:\s*(.+)\ntitle:\s*"(.+)"\npriority:\s*(.+)\nstatus:\s*(.+)/g;
  
  let match;
  while ((match = taskRegex.exec(content)) !== null) {
    tasks.push({
      external_id: match[1],
      title: match[2],
      priority: match[3],
      status: match[4]
    });
  }
  
  return tasks;
}

function parsePipelineTasks(content) {
  // Extract action items from pipeline
  const tasks = [];
  const actionRegex = /-\s*\[\]\s*(.+)/g;
  
  let match;
  while ((match = actionRegex.exec(content)) !== null) {
    tasks.push({
      title: match[1],
      priority: 'medium',
      status: 'not_started',
      source: 'pipeline'
    });
  }
  
  return tasks;
}

async function createNotionTask(task) {
  if (!NOTION_API_KEY || !DATABASE_ID) {
    console.log('   ⚠️  Missing NOTION_API_KEY or DATABASE_ID');
    return;
  }
  
  // Simplified - actual implementation uses @notionhq/client
  console.log(`   📝 ${task.title} (priority: ${task.priority})`);
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  syncTasks().catch(console.error);
}

export { syncTasks, parseMarkdownTasks, parsePipelineTasks };
