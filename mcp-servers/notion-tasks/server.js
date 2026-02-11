/**
 * Notion Tasks MCP Server
 * Provides CRUD operations for Notion Tasks database via MCP protocol
 * 
 * Start: node mcp-servers/notion-tasks/server.js
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { Client } from '@notionhq/client';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Notion client
const notion = new Client({
  auth: process.env.NOTION_API_KEY || process.env.NOTION_INTEGRATION_TOKEN
});

const DATABASE_ID = process.env.NOTION_TASKS_DATABASE_ID || '';

// Create MCP server
const server = new Server({
  name: 'notion-tasks',
  version: '1.0.0'
});

// Tool definitions
const tools = [
  {
    name: 'list_tasks',
    description: 'List tasks from Notion Tasks database with optional filters',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['not_started', 'in_progress', 'completed'], description: 'Filter by status' },
        priority: { type: 'string', enum: ['urgent', 'medium', 'low'], description: 'Filter by priority' },
        limit: { type: 'number', description: 'Max results (default 50)' }
      }
    }
  },
  {
    name: 'get_task',
    description: 'Get a single task by ID',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string', description: 'Notion page ID' }
      },
      required: ['task_id']
    }
  },
  {
    name: 'create_task',
    description: 'Create a new task in Notion Tasks database',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Task title' },
        priority: { type: 'string', enum: ['urgent', 'medium', 'low'], default: 'medium' },
        due_date: { type: 'string', description: 'Due date (ISO 8601)' },
        timebox: { type: 'string', description: 'Timebox label (e.g., "⚡ Quick Win")' },
        estimate: { type: 'string', description: 'Time estimate (e.g., "5-30 min")' },
        notes: { type: 'string', description: 'Additional notes' }
      },
      required: ['title']
    }
  },
  {
    name: 'update_task',
    description: 'Update an existing task',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string', description: 'Notion page ID' },
        title: { type: 'string', description: 'New title' },
        status: { type: 'string', enum: ['not_started', 'in_progress', 'completed'] },
        priority: { type: 'string', enum: ['urgent', 'medium', 'low'] }
      },
      required: ['task_id']
    }
  },
  {
    name: 'delete_task',
    description: 'Archive (delete) a task',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string', description: 'Notion page ID' }
      },
      required: ['task_id']
    }
  },
  {
    name: 'sync_tasks',
    description: 'Sync tasks from source (file, API, or other) to Notion',
    inputSchema: {
      type: 'object',
      properties: {
        source: { type: 'string', enum: ['file', 'api', 'pipeline'], description: 'Sync source type' },
        dry_run: { type: 'boolean', default: false, description: 'Preview without creating' }
      },
      required: ['source']
    }
  }
];

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case 'list_tasks': {
        const filter = {};
        if (args.status) filter.status = { equals: args.status };
        if (args.priority) filter.priority = { equals: args.priority };
        
        const response = await notion.databases.query({
          database_id: DATABASE_ID,
          filter: Object.keys(filter).length > 0 ? { and: Object.values(filter) } : undefined,
          page_size: args.limit || 50
        });
        
        return { content: [{ type: 'text', text: JSON.stringify(response.results, null, 2) }] };
      }
      
      case 'get_task': {
        const page = await notion.pages.retrieve({ page_id: args.task_id });
        return { content: [{ type: 'text', text: JSON.stringify(page, null, 2) }] };
      }
      
      case 'create_task': {
        const properties = {
          Name: { title: [{ text: { content: args.title } }] },
          Status: { select: { name: args.status || 'not_started' } },
          Priority: { select: { name: args.priority || 'medium' } }
        };
        
        if (args.due_date) {
          properties['Due Date'] = { date: { start: args.due_date } };
        }
        if (args.timebox) {
          properties['Timebox'] = { rich_text: [{ text: { content: args.timebox } }] };
        }
        if (args.estimate) {
          properties['Estimate'] = { rich_text: [{ text: { content: args.estimate } }] };
        }
        if (args.notes) {
          properties['Notes'] = { rich_text: [{ text: { content: args.notes } }] };
        }
        
        const page = await notion.pages.create({
          parent: { database_id: DATABASE_ID },
          properties
        });
        
        return { content: [{ type: 'text', text: `Created task: ${page.id}` }] };
      }
      
      case 'update_task': {
        const properties = {};
        if (args.title) properties.Name = { title: [{ text: { content: args.title } }] };
        if (args.status) properties.Status = { select: { name: args.status } };
        if (args.priority) properties.Priority = { select: { name: args.priority } };
        
        const page = await notion.pages.update({
          page_id: args.task_id,
          properties
        });
        
        return { content: [{ type: 'text', text: `Updated task: ${page.id}` }] };
      }
      
      case 'delete_task': {
        await notion.pages.update({
          page_id: args.task_id,
          archived: true
        });
        return { content: [{ type: 'text', text: `Archived task: ${args.task_id}` }] };
      }
      
      case 'sync_tasks': {
        return { content: [{ type: 'text', text: `Sync from ${args.source} - dry_run: ${args.dry_run}` }] };
      }
      
      default:
        return { content: [{ type: 'text', text: `Unknown tool: ${name}` }] };
    }
  } catch (error) {
    return { content: [{ type: 'text', text: `Error: ${error.message}` }] };
  }
});

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Start server
const transport = new StdioServerTransport();
server.connect(transport).then(() => {
  console.log('Notion Tasks MCP Server running...');
}).catch(console.error);
