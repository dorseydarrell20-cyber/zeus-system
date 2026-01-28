#!/usr/bin/env node
/**
 * NOTION TASK CREATOR - Automation #1
 * 
 * What it does:
 * 1. Reads NOTION_TASKS.md from daily-brief.js output
 * 2. Creates tasks in Notion via API
 * 3. Supports dry-run mode for safety
 * 
 * Usage:
 *   node scripts/notion-tasks.js --dry-run    # Preview without creating
 *   node scripts/notion-tasks.js              # Actually create tasks
 * 
 * Prerequisites:
 *   Set NOTION_API_KEY and NOTION_DATABASE_ID env vars
 */

import { readFileSync, existsSync, writeFileSync } from 'fs';
import { join } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const TASKS_FILE = process.argv.includes('--tasks')
  ? process.argv[process.argv.indexOf('--tasks') + 1]
  : join(WORKSPACE, 'NOTION_TASKS.md');
const DRY_RUN = process.argv.includes('--dry-run') || process.argv.includes('-n');
const NOTION_TASKS_DB = process.env.NOTION_DATABASE_ID;
const NOTION_API_KEY = process.env.NOTION_API_KEY;

// Parse NOTION_TASKS.md format
function parseNotionTasks(content) {
  const tasks = [];
  const blocks = content.split(/^---\s*$/m);
  
  for (const block of blocks) {
    if (!block.trim() || !block.includes('id: task-')) continue;
    
    const lines = block.split('\n');
    const task = { id: '', title: '', priority: '', status: '', timebox: '', estimate: '' };
    
    for (const line of lines) {
      const match = line.match(/^(\w+):\s*(.+)$/);
      if (match) {
        const [, key, value] = match;
        switch (key) {
          case 'id': task.id = value; break;
          case 'title': task.title = value; break;
          case 'priority': task.priority = value; break;
          case 'status': task.status = value; break;
          case 'timebox': task.timebox = value; break;
          case 'estimate': task.estimate = value; break;
        }
      }
    }
    
    if (task.id && task.title) {
      tasks.push(task);
    }
  }
  
  return tasks;
}

// Create Notion API request body
function createNotionPage(task) {
  const priorityEmoji = {
    urgent: '🔴',
    high: '🟠',
    medium: '🟡',
    low: '⚪'
  };
  
  const emoji = priorityEmoji[task.priority] || '⚪';
  
  return {
    parent: { database_id: NOTION_TASKS_DB },
    icon: { emoji },
    properties: {
      Name: {
        title: [{ text: { content: task.title } }]
      },
      Priority: {
        select: { name: task.priority || 'medium' }
      },
      Status: {
        select: { name: task.status || 'Not Started' }
      },
      Timebox: {
        select: { name: task.timebox || 'Standard Block' }
      },
      Estimate: {
        rich_text: [{ text: { content: task.estimate || '' } }]
      },
      'Task ID': {
        rich_text: [{ text: { content: task.id } }]
      },
      'Created By': {
        people: [] // Will be set by Notion based on API key
      }
    },
    children: [
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{
            type: 'text',
            text: { content: `Auto-generated from Daily Brief. ID: ${task.id}` }
          }]
        }
      }
    ]
  };
}

async function createTaskInNotion(task) {
  if (DRY_RUN) {
    console.log(`   [DRY-RUN] Would create: ${task.title}`);
    return { success: true, dryRun: true, task };
  }
  
  if (!NOTION_API_KEY || !NOTION_TASKS_DB) {
    console.log('   ⚠️  Missing NOTION_API_KEY or NOTION_DATABASE_ID');
    return { success: false, error: 'Missing env vars', task };
  }
  
  try {
    const response = await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NOTION_API_KEY}`,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28'
      },
      body: JSON.stringify(createNotionPage(task))
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Notion API error');
    }
    
    const result = await response.json();
    console.log(`   ✅ Created: ${task.title}`);
    return { success: true, id: result.id, task };
  } catch (error) {
    console.log(`   ❌ Failed: ${task.title} - ${error.message}`);
    return { success: false, error: error.message, task };
  }
}

async function main() {
  console.log('\n📓 NOTION TASK CREATOR\n');
  
  if (!existsSync(TASKS_FILE)) {
    console.log(`❌ No tasks file found: ${TASKS_FILE}`);
    console.log('Run `node scripts/daily-brief.js` first to generate tasks.\n');
    process.exit(1);
  }
  
  const content = readFileSync(TASKS_FILE, 'utf-8');
  const tasks = parseNotionTasks(content);
  
  if (tasks.length === 0) {
    console.log('⚠️  No valid tasks found in file.\n');
    process.exit(0);
  }
  
  console.log(`📋 Found ${tasks.length} tasks to create`);
  console.log(`Mode: ${DRY_RUN ? '🔍 DRY-RUN (preview only)' : '🚀 LIVE (creating in Notion)'}\n`);
  
  if (DRY_RUN) {
    console.log('Preview:');
    tasks.forEach(t => console.log(`   - ${t.title} [${t.priority}]`));
  } else {
    console.log('Creating tasks...\n');
    
    let successCount = 0;
    let failCount = 0;
    
    for (const task of tasks) {
      const result = await createTaskInNotion(task);
      if (result.success) successCount++;
      else failCount++;
    }
    
    console.log(`\n📊 RESULTS: ${successCount} created, ${failCount} failed`);
  }
  
  console.log('\n💡 To set up:');
  console.log('   export NOTION_API_KEY="secret_..."');
  console.log('   export NOTION_DATABASE_ID="..."');
  console.log('   node scripts/notion-tasks.js\n');
  
  // Save last run info
  const lastRunFile = join(WORKSPACE, '.notion-tasks-last-run.json');
  writeFileSync(lastRunFile, JSON.stringify({
    date: new Date().toISOString(),
    tasksCount: tasks.length,
    mode: DRY_RUN ? 'dry-run' : 'live',
    file: TASKS_FILE
  }, null, 2));
}

main().catch(console.error);
