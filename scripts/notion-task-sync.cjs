/**
 * Notion Task Sync - MCP Integration
 * 
 * Provides MCP tools for creating/syncing tasks to Notion
 * Requires NOTION_API_KEY environment variable
 * 
 * Tools provided:
 * - notion_create_task: Create a task in Notion
 * - notion_list_tasks: List tasks from Notion database
 * - notion_update_task: Update task status
 * - notion_sync_local: Sync local tasks to Notion
 * 
 * Usage: 
 *   node scripts/notion-task-sync.cjs --help
 */

const https = require('https');

// Configuration
const CONFIG = {
  notionVersion: '2022-06-28',
  // These would come from environment in production
  apiKey: process.env.NOTION_API_KEY || null,
  databaseId: process.env.NOTION_TASKS_DB_ID || null
};

/**
 * Notion API client
 */
class NotionClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'api.notion.com';
  }

  async request(endpoint, method = 'GET', body = null) {
    if (!this.apiKey) {
      throw new Error('NOTION_API_KEY not configured');
    }

    const options = {
      hostname: this.baseUrl,
      port: 443,
      path: `/v1${endpoint}`,
      method,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Notion-Version': CONFIG.notionVersion,
        'Content-Type': 'application/json'
      }
    };

    return new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve(parsed);
            } else {
              reject(new Error(`Notion API error: ${res.statusCode} - ${JSON.stringify(parsed)}`));
            }
          } catch (e) {
            reject(e);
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

  async createPage(databaseId, properties) {
    return this.request(`/pages`, 'POST', {
      parent: { database_id: databaseId },
      properties
    });
  }

  async queryDatabase(databaseId, filter = null) {
    const body = filter ? { filter } : {};
    return this.request(`/databases/${databaseId}/query`, 'POST', body);
  }

  async updatePage(pageId, properties) {
    return this.request(`/pages/${pageId}`, 'PATCH', { properties });
  }
}

/**
 * Task from local format to Notion properties
 */
function localTaskToNotionProperties(task) {
  const properties = {
    Name: {
      title: [{ text: { content: task.title } }]
    },
    Status: {
      status: { name: task.status || 'Not started' }
    },
    Priority: {
      select: { name: task.priority || 'Medium' }
    }
  };

  if (task.timebox) {
    properties.Timebox = { select: { name: task.timebox } };
  }

  if (task.due) {
    properties.Due = { date: { start: task.due } };
  }

  if (task.estimate) {
    properties.Estimate = { rich_text: [{ text: { content: task.estimate } }] };
  }

  return properties;
}

/**
 * MCP Tool Schema - For integration with OpenClaw MCP
 */
const MCP_TOOLS = {
  notion_create_task: {
    name: 'notion_create_task',
    description: 'Create a new task in Notion Tasks database',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Task title' },
        status: { type: 'string', enum: ['Not started', 'In progress', 'Done'], default: 'Not started' },
        priority: { type: 'string', enum: ['Urgent', 'High', 'Medium', 'Low'], default: 'Medium' },
        timebox: { type: 'string', description: 'Timebox category (e.g., ⚡ Quick Win, 🔧 Deep Work)' },
        due: { type: 'string', description: 'Due date (ISO 8601)' },
        estimate: { type: 'string', description: 'Time estimate (e.g., 30 min, 2 hours)' }
      },
      required: ['title']
    }
  },
  notion_list_tasks: {
    name: 'notion_list_tasks',
    description: 'List tasks from Notion, optionally filtered',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'Filter by status' },
        priority: { type: 'string', description: 'Filter by priority' },
        limit: { type: 'number', default: 10 }
      }
    }
  },
  notion_update_task: {
    name: 'notion_update_task',
    description: 'Update a task in Notion by page ID',
    inputSchema: {
      type: 'object',
      properties: {
        pageId: { type: 'string', description: 'Notion page ID' },
        status: { type: 'string', enum: ['Not started', 'In progress', 'Done'] },
        priority: { type: 'string', enum: ['Urgent', 'High', 'Medium', 'Low'] }
      },
      required: ['pageId']
    }
  }
};

/**
 * Sync local tasks from NOTION_TASKS.md to Notion
 */
async function syncLocalTasks(localFilePath, notionClient, databaseId) {
  // This would parse NOTION_TASKS.md and sync to Notion
  // Placeholder implementation
  console.log('📝 Local task sync:');
  console.log(`   Source: ${localFilePath}`);
  console.log(`   Target: Notion DB ${databaseId}`);
  console.log('');
  console.log('⚠️  Notion API credentials required for sync');
  console.log('   Set NOTION_API_KEY and NOTION_TASKS_DB_ID');
  
  return { synced: 0, errors: [] };
}

// CLI
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Notion Task Sync - MCP Integration

Usage:
  node notion-task-sync.cjs [command]

Commands:
  test          Test Notion API connection
  tools         List available MCP tools
  sync          Sync local tasks to Notion (requires credentials)

Environment:
  NOTION_API_KEY      Your Notion integration token
  NOTION_TASKS_DB_ID  Tasks database ID

Examples:
  NOTION_API_KEY=xxx NOTION_TASKS_DB_ID=yyy node notion-task-sync.cjs test
  node notion-task-sync.cjs tools
`);
    return;
  }

  if (args.includes('tools')) {
    console.log('📋 MCP Tools Schema:\n');
    console.log(JSON.stringify(MCP_TOOLS, null, 2));
    return;
  }

  if (args.includes('test')) {
    if (!CONFIG.apiKey) {
      console.log('❌ NOTION_API_KEY not set');
      console.log('');
      console.log('To test:');
      console.log('  NOTION_API_KEY=your_key node notion-task-sync.cjs test');
      return;
    }
    
    console.log('🔌 Testing Notion API connection...');
    const client = new NotionClient(CONFIG.apiKey);
    
    try {
      // Just test that we can make a request
      await client.request('/users/me');
      console.log('✅ Notion API connection successful');
    } catch (err) {
      console.log('❌ Notion API error:', err.message);
    }
    return;
  }

  // Default: show status
  console.log('📋 Notion Task Sync');
  console.log(`   API Key: ${CONFIG.apiKey ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   Database ID: ${CONFIG.databaseId ? '✅ Configured' : '❌ Missing'}`);
  console.log('');
  console.log('Run with --help for usage');
}

module.exports = { 
  NotionClient, 
  MCP_TOOLS, 
  localTaskToNotionProperties,
  syncLocalTasks 
};

if (require.main === module) {
  main().catch(console.error);
}
