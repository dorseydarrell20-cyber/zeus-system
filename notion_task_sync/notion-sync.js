/**
 * Notion Task Sync - MCP Integration
 * Bi-directional sync between Daily Brief tasks and Notion Tasks database
 * 
 * Features:
 * - Push tasks from NOTION_TASKS.md → Notion database
 * - Pull tasks from Notion → Generate local task files
 * - Dry-run mode for safety
 * - Sync status tracking
 * 
 * Usage:
 *   node notion-sync.js --push          # Push tasks to Notion
 *   node notion-sync.js --pull          # Pull tasks from Notion
 *   node notion-sync.js --status        # Check sync status
 *   node notion-sync.js --dry-run       # Preview without changes
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const CONFIG = {
  workspace: process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd',
  tasksFile: 'NOTION_TASKS.md',
  syncStateFile: '.notion-sync-state.json',
  notionApiKey: process.env.NOTION_API_KEY,
  notionDatabaseId: process.env.NOTION_DATABASE_ID,
  notionVersion: '2022-06-28'
};

const TASKS_PATH = path.join(CONFIG.workspace, CONFIG.tasksFile);
const STATE_PATH = path.join(CONFIG.workspace, CONFIG.syncStateFile);

// Load sync state
function loadState() {
  if (fs.existsSync(STATE_PATH)) {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  }
  return { lastPush: null, lastPull: null, pushedTasks: [], pulledTasks: [] };
}

function saveState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

// Parse local tasks file
function parseLocalTasks(content) {
  const tasks = [];
  const blocks = content.split(/^---\s*$/m);
  
  for (const block of blocks) {
    if (!block.trim() || !block.includes('id: task-')) continue;
    
    const lines = block.split('\n');
    const task = { id: '', title: '', priority: '', status: '', timebox: '', estimate: '', type: '' };
    
    for (const line of lines) {
      const match = line.match(/^(\w+):\s*(.+)$/);
      if (match) {
        const [, key, value] = match;
        task[key] = value.trim();
      }
    }
    
    if (task.id && task.title) {
      tasks.push(task);
    }
  }
  
  return tasks;
}

// Notion API helpers
function notionRequest(endpoint, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    if (!CONFIG.notionApiKey || !CONFIG.notionDatabaseId) {
      reject(new Error('Missing NOTION_API_KEY or NOTION_DATABASE_ID'));
      return;
    }
    
    const options = {
      hostname: 'api.notion.com',
      path: `/v1${endpoint}`,
      method,
      headers: {
        'Authorization': `Bearer ${CONFIG.notionApiKey}`,
        'Content-Type': 'application/json',
        'Notion-Version': CONFIG.notionVersion
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error('Invalid JSON response'));
        }
      });
    });
    
    req.on('error', reject);
    
    if (body) {
      req.write(JSON.stringify(body));
    }
    
    req.end();
  });
}

// Query Notion database
async function queryNotionDatabase() {
  const response = await notionRequest(`/databases/${CONFIG.notionDatabaseId}/query`, 'POST', {
    filter: {
      property: 'Status',
      status: { does_not_equal: 'Done' }
    },
    sorts: [{ property: 'Priority', direction: 'descending' }]
  });
  
  return response.results || [];
}

// Parse Notion page to task format
function parseNotionPage(page) {
  const props = page.properties;
  
  return {
    notionId: page.id,
    title: props.Name?.title?.[0]?.plain_text || 'Untitled',
    priority: props.Priority?.select?.name || 'medium',
    status: props.Status?.select?.name || 'Not Started',
    timebox: props.Timebox?.select?.name || 'Standard Block',
    estimate: props.Estimate?.rich_text?.[0]?.plain_text || '',
    taskId: props['Task ID']?.rich_text?.[0]?.plain_text || '',
    createdAt: page.created_time
  };
}

// Create task in Notion
function createNotionPageBody(task) {
  const priorityMap = {
    urgent: '🔴', high: '🟠', medium: '🟡', low: '⚪'
  };
  
  return {
    parent: { database_id: CONFIG.notionDatabaseId },
    icon: { emoji: priorityMap[task.priority] || '⚪' },
    properties: {
      Name: { title: [{ text: { content: task.title } }] },
      Priority: { select: { name: task.priority || 'medium' } },
      Status: { select: { name: task.status || 'Not Started' } },
      Timebox: { select: { name: task.timebox || 'Standard Block' } },
      Estimate: { rich_text: [{ text: { content: task.estimate || '' } }] },
      'Task ID': { rich_text: [{ text: { content: task.id } }] }
    }
  };
}

// Push tasks to Notion
async function pushTasks(dryRun = false) {
  console.log('\n📤 PUSHING TASKS TO NOTION\n');
  
  if (!fs.existsSync(TASKS_PATH)) {
    console.log('❌ No tasks file found. Run daily-brief.js first.');
    return { success: false, error: 'No tasks file' };
  }
  
  const content = fs.readFileSync(TASKS_PATH, 'utf8');
  const tasks = parseLocalTasks(content);
  
  if (tasks.length === 0) {
    console.log('⚠️ No valid tasks found');
    return { success: true, count: 0 };
  }
  
  const state = loadState();
  const newTasks = tasks.filter(t => !state.pushedTasks.includes(t.id));
  
  console.log(`📋 Total tasks: ${tasks.length}`);
  console.log(`🆕 New tasks: ${newTasks.length}`);
  console.log(`Mode: ${dryRun ? '🔍 DRY-RUN' : '🚀 LIVE'}\n`);
  
  if (newTasks.length === 0) {
    console.log('✅ All tasks already pushed');
    return { success: true, count: 0 };
  }
  
  if (dryRun) {
    console.log('Would create:');
    newTasks.forEach(t => console.log(`   - ${t.title} [${t.priority}]`));
    return { success: true, count: newTasks.length, dryRun: true };
  }
  
  let created = 0;
  let failed = 0;
  
  for (const task of newTasks) {
    try {
      await notionRequest('/pages', 'POST', createNotionPageBody(task));
      state.pushedTasks.push(task.id);
      console.log(`   ✅ ${task.title}`);
      created++;
    } catch (error) {
      console.log(`   ❌ ${task.title}: ${error.message}`);
      failed++;
    }
  }
  
  state.lastPush = new Date().toISOString();
  saveState(state);
  
  console.log(`\n📊 RESULTS: ${created} created, ${failed} failed`);
  return { success: failed === 0, count: created, failed };
}

// Pull tasks from Notion
async function pullTasks(dryRun = false) {
  console.log('\n📥 PULLING TASKS FROM NOTION\n');
  
  const state = loadState();
  
  console.log(`Mode: ${dryRun ? '🔍 DRY-RUN' : '🚀 LIVE'}\n`);
  
  try {
    const pages = await queryNotionDatabase();
    const tasks = pages.map(parseNotionPage);
    
    console.log(`📋 Found ${tasks.length} tasks in Notion`);
    
    if (dryRun) {
      tasks.forEach(t => console.log(`   - ${t.title} [${t.status}]`));
      return { success: true, count: tasks.length, dryRun: true };
    }
    
    // Generate task file format
    let taskFile = '# TASKS FROM NOTION\n';
    taskFile += `# Pulled: ${new Date().toISOString()}\n`;
    taskFile += `# Total: ${tasks.length}\n\n`;
    
    for (const task of tasks) {
      taskFile += `---\n`;
      taskFile += `id: notion-${task.notionId.substring(0, 8)}\n`;
      taskFile += `title: ${task.title}\n`;
      taskFile += `priority: ${task.priority}\n`;
      taskFile += `status: ${task.status}\n`;
      taskFile += `timebox: ${task.timebox}\n`;
      taskFile += `estimate: ${task.estimate}\n`;
      taskFile += `type: from_notion\n`;
      taskFile += `\n`;
    }
    
    const outputPath = path.join(CONFIG.workspace, 'NOTION_PULLED_TASKS.md');
    fs.writeFileSync(outputPath, taskFile);
    
    state.lastPull = new Date().toISOString();
    state.pulledTasks = tasks.map(t => t.notionId);
    saveState(state);
    
    console.log(`📄 Exported to: ${outputPath}`);
    console.log(`📊 ${tasks.length} tasks pulled`);
    
    return { success: true, count: tasks.length };
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Check sync status
async function checkStatus() {
  console.log('\n🔍 SYNC STATUS\n');
  
  const state = loadState();
  
  console.log('Configuration:');
  console.log(`   API Key: ${CONFIG.notionApiKey ? '✅ Set' : '❌ Missing'}`);
  console.log(`   Database ID: ${CONFIG.notionDatabaseId ? '✅ Set' : '❌ Missing'}`);
  
  console.log('\nSync State:');
  console.log(`   Last Push: ${state.lastPush || 'Never'}`);
  console.log(`   Last Pull: ${state.lastPull || 'Never'}`);
  console.log(`   Pushed Tasks: ${state.pushedTasks.length}`);
  console.log(`   Pulled Tasks: ${state.pulledTasks.length}`);
  
  return state;
}

// CLI
const args = process.argv.slice(2);

async function main() {
  console.log('📓 NOTION TASK SYNC\n');
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage:');
    console.log('   node notion-sync.js --push      Push local tasks to Notion');
    console.log('   node notion-sync.js --pull      Pull tasks from Notion');
    console.log('   node notion-sync.js --status    Check sync status');
    console.log('   node notion-sync.js --dry-run   Preview without changes');
    console.log('');
    console.log('Environment:');
    console.log('   export NOTION_API_KEY="secret_..."');
    console.log('   export NOTION_DATABASE_ID="..."');
    return;
  }
  
  const dryRun = args.includes('--dry-run') || args.includes('-n');
  
  if (args.includes('--status')) {
    await checkStatus();
  } else if (args.includes('--push')) {
    await pushTasks(dryRun);
  } else if (args.includes('--pull')) {
    await pullTasks(dryRun);
  } else {
    console.log('Unknown command. Use --help for usage.');
  }
  
  console.log('');
}

main().catch(console.error);
