/**
 * Notion MCP Server
 * Creates tasks in Notion via MCP protocol
 * 
 * Usage: node notion_mcp_server.js [--dry-run]
 */

const { Client } = require('@notionhq/client');
const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
  NOTION_API_KEY: process.env.NOTION_API_KEY || '',
  NOTION_DATABASE_ID: process.env.NOTION_DATABASE_ID || '',
  DRY_RUN: process.argv.includes('--dry-run') || process.env.DRY_RUN === 'true',
  WEBHOOK_URL: process.env.WEBHOOK_URL || 'http://localhost:3737/api/webhook/notion'
};

// Priority to Notion property mapping
const PRIORITY_MAP = {
  urgent: { name: 'Urgent', color: 'red' },
  high: { name: 'High', color: 'orange' },
  medium: { name: 'Medium', color: 'yellow' },
  low: { name: 'Low', color: 'blue' }
};

/**
 * Initialize Notion client
 */
function getNotionClient() {
  if (!CONFIG.NOTION_API_KEY) {
    console.log('⚠️  WARNING: NOTION_API_KEY not set, running in dry-run mode');
    CONFIG.DRY_RUN = true;
    return null;
  }
  
  return new Client({ auth: CONFIG.NOTION_API_KEY });
}

/**
 * Validate task request
 */
function validateTaskRequest(body) {
  const errors = [];
  
  if (!body.title || typeof body.title !== 'string') {
    errors.push('title is required and must be a string');
  }
  
  if (!body.priority || !['urgent', 'high', 'medium', 'low'].includes(body.priority)) {
    errors.push('priority must be one of: urgent, high, medium, low');
  }
  
  if (errors.length > 0) {
    return { valid: false, errors };
  }
  
  return { valid: true };
}

/**
 * Create task in Notion
 */
async function createTask(body) {
  const validation = validateTaskRequest(body);
  
  if (!validation.valid) {
    return {
      success: false,
      error: `Validation failed: ${validation.errors.join(', ')}`
    };
  }
  
  const notion = getNotionClient();
  
  if (CONFIG.DRY_RUN) {
    console.log('🔍 DRY RUN: Would create task:', JSON.stringify(body, null, 2));
    return {
      success: true,
      task: {
        id: `dry-run-${Date.now()}`,
        title: body.title,
        priority: body.priority,
        status: body.status || 'not_started',
        url: 'https://notion.so/dry-run',
        created_at: new Date().toISOString()
      },
      dry_run: true
    };
  }
  
  try {
    // Build Notion properties
    const properties = {
      Name: {
        title: [{ text: { content: body.title } }]
      },
      Priority: {
        select: PRIORITY_MAP[body.priority] || PRIORITY_MAP.medium
      },
      Status: {
        select: { name: body.status || 'Not Started' }
      }
    };
    
    if (body.timebox) {
      properties.Timebox = { rich_text: [{ text: { content: body.timebox } }] };
    }
    
    if (body.estimate) {
      properties.Estimate = { rich_text: [{ text: { content: body.estimate } }] };
    }
    
    if (body.notes) {
      properties.Notes = { rich_text: [{ text: { content: body.notes } }] };
    }
    
    const response = await notion.pages.create({
      parent: { database_id: CONFIG.NOTION_DATABASE_ID },
      properties
    });
    
    const task = {
      id: response.id,
      title: body.title,
      priority: body.priority,
      status: body.status || 'not_started',
      url: response.url,
      created_at: response.created_time
    };
    
    // Notify via webhook
    await notifyWebhook('task.created', task);
    
    console.log('✅ Task created:', task.title);
    
    return { success: true, task };
    
  } catch (error) {
    console.error('❌ Failed to create task:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send webhook notification
 */
async function notifyWebhook(event, data) {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event,
        timestamp: new Date().toISOString(),
        data
      })
    });
    
    if (!response.ok) {
      console.warn('⚠️ Webhook notification failed');
    }
  } catch (error) {
    console.warn('⚠️ Could not send webhook:', error.message);
  }
}

/**
 * List tasks from Notion
 */
async function listTasks(options = {}) {
  const notion = getNotionClient();
  
  if (CONFIG.DRY_RUN) {
    console.log('🔍 DRY RUN: Would list tasks with filters:', JSON.stringify(options));
    return { success: true, tasks: [], dry_run: true };
  }
  
  try {
    const response = await notion.databases.query({
      database_id: CONFIG.NOTION_DATABASE_ID,
      filter: options.filter || undefined,
      sorts: options.sorts || [{ timestamp: 'created_time', direction: 'descending' }],
      page_size: options.limit || 100
    });
    
    const tasks = response.results.map(page => ({
      id: page.id,
      title: page.properties.Name?.title?.[0]?.plain_text || 'Untitled',
      priority: page.properties.Priority?.select?.name || 'Medium',
      status: page.properties.Status?.select?.name || 'Not Started',
      url: page.url,
      created_at: page.created_time
    }));
    
    return { success: true, tasks };
    
  } catch (error) {
    console.error('❌ Failed to list tasks:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * HTTP Server for MCP protocol
 */
async function startServer() {
  const http = require('http');
  
  const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    
    if (req.method === 'POST' && req.url === '/api/task') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', async () => {
        try {
          const taskData = JSON.parse(body);
          const result = await createTask(taskData);
          res.writeHead(result.success ? 201 : 400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
        } catch (error) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: error.message }));
        }
      });
      return;
    }
    
    if (req.method === 'GET' && req.url === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ 
        status: 'ok', 
        dry_run: CONFIG.DRY_RUN,
        timestamp: new Date().toISOString() 
      }));
      return;
    }
    
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Not Found' }));
  });
  
  const PORT = process.env.PORT || 3738;
  server.listen(PORT, () => {
    console.log(`🚀 Notion MCP Server running on port ${PORT}`);
    console.log(`   Dry run: ${CONFIG.DRY_RUN}`);
    console.log(`   Endpoint: POST /api/task`);
    console.log(`   Health: GET /api/health`);
  });
}

// Export for testing
module.exports = {
  createTask,
  listTasks,
  validateTaskRequest,
  PRIORITY_MAP,
  CONFIG
};

// Run server if called directly
if (require.main === module) {
  startServer().catch(console.error);
}
