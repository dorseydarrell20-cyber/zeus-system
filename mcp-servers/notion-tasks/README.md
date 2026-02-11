# Notion Tasks MCP Server

**Created:** 2026-02-11
**Status:** Ready for Deployment

## Overview

MCP (Model Context Protocol) server providing CRUD operations for Notion Tasks database. Enables automated task sync from any MCP-compatible client.

## Prerequisites

- Node.js 18+
- Notion Integration Token
- Notion Tasks Database ID

## Setup

### 1. Install Dependencies
```bash
cd mcp-servers/notion-tasks
npm install @modelcontextprotocol/sdk @notionhq/client dotenv
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Environment Variables
```env
NOTION_API_KEY=secret_your_integration_token
NOTION_INTEGRATION_TOKEN=secret_your_integration_token
NOTION_TASKS_DATABASE_ID=your_database_id
```

### 4. Start Server
```bash
# Development
node server.js

# Production (PM2)
pm2 start server.js --name notion-tasks-mcp
```

## Available Tools

| Tool | Description |
|------|-------------|
| `list_tasks` | List tasks with optional status/priority filters |
| `get_task` | Get single task by ID |
| `create_task` | Create new task with title, priority, due date |
| `update_task` | Update task status, priority, title |
| `delete_task` | Archive (soft delete) a task |
| `sync_tasks` | Sync tasks from external source |

## Usage Examples

### Create Task
```json
{
  "tool": "create_task",
  "arguments": {
    "title": "Revenue follow-up call",
    "priority": "urgent",
    "due_date": "2026-02-15",
    "timebox": "⚡ Quick Win",
    "estimate": "15-30 min"
  }
}
```

### List Urgent Tasks
```json
{
  "tool": "list_tasks",
  "arguments": {
    "status": "not_started",
    "priority": "urgent",
    "limit": 10
  }
}
```

### Update Task Status
```json
{
  "tool": "update_task",
  "arguments": {
    "task_id": "page-id-here",
    "status": "in_progress"
  }
}
```

## Auto-Sync Configuration

### Every 30 Minutes (cron)
```bash
# Add to crontab
*/30 * * * * node /path/to/sync.js
```

### On File Change (nodemon)
```bash
# Watch for NOTION_TASKS.md changes
nodemon --watch NOTION_TASKS.md sync.js
```

## Files

- `server.js` - MCP server implementation
- `sync.js` - Auto-sync script
- `test.js` - Integration tests
- `README.md` - This file

## Test

```bash
# Test MCP server
node test.js

# Test with actual Notion API (requires credentials)
node test.js --live
```

## Integration

### Claude Code
```json
{
  "mcpServers": {
    "notion-tasks": {
      "command": "node",
      "args": ["/path/to/mcp-servers/notion-tasks/server.js"],
      "env": {
        "NOTION_API_KEY": "your-key"
      }
    }
  }
}
```

## Next Steps

- [ ] Add Notion API credentials to .env
- [ ] Run `npm install`
- [ ] Test with `node test.js --live`
- [ ] Configure MCP integration in Claude Code
- [ ] Set up auto-sync cron job
