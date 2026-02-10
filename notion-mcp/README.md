# Notion MCP Server - Task Sync Integration

> **Night Shift Sprint 3** | Status: ✅ Core Build Complete

MCP (Model Context Protocol) server for syncing tasks from Mission Control to Notion. Features built-in dry-run mode for safe testing.

## 🚀 Quick Start

```bash
# Install dependencies
cd notion-mcp
npm install

# Run in safe preview mode (no actual Notion changes)
npm run dev

# Run in live mode (creates tasks in Notion)
npm start
```

## ⚙️ Configuration

Set environment variables (create `.env` file):

```env
# Required for live syncing
NOTION_API_KEY=secret_your_notion_api_key
NOTION_DATABASE_ID=your_database_id

# Optional
NOTION_DRY_RUN=true          # Set to 'false' to enable real syncing
NOTION_MCP_PORT=3001         # Server port (default: 3001)
NOTION_API_VERSION=2022-06-28
```

### Getting Notion Credentials

1. **API Key**: [Create integration](https://www.notion.so/my-integrations)
   - Go to https://www.notion.so/my-integrations
   - Click "New integration"
   - Copy the "Internal Integration Secret"

2. **Database ID**: 
   - Open your Notion database
   - Copy the URL - the ID is the 32-character string after the workspace name
   - Format: `https://www.notion.so/YourWorkspaceName-[DATABASE_ID]`

3. **Share Database**:
   - Open your Notion database
   - Click "..." menu → "Add connections"
   - Select your integration

## 📋 Database Setup

Your Notion database needs these properties:

| Property | Type | Options |
|----------|------|---------|
| Name | Title | - |
| Status | Select | Not Started, In Progress, Done |
| Priority | Select | High, Medium, Low |
| Description | Rich Text | - |
| Timebox | Rich Text | - |
| Source | Select | Mission Control, Other |
| Created At | Date | - |

## 🔌 API Endpoints

### Health Check
```
GET /health
```
Response:
```json
{
  "status": "healthy",
  "dryRun": true,
  "configured": true,
  "lastSync": "2026-02-10T03:15:00.000Z"
}
```

### Preview Task (Safe)
```
POST /api/sync/preview
Content-Type: application/json

{
  "title": "Write music today",
  "description": "At least 30 min session",
  "priority": "High",
  "status": "Not Started",
  "timebox": "Quick Win",
  "source": "Mission Control"
}
```

### Create Task
```
POST /api/sync/task
Content-Type: application/json

{
  "title": "Create daily brief automation",
  "priority": "Medium",
  "timebox": "Quick Win"
}
```
Response:
```json
{
  "success": true,
  "dryRun": false,
  "task": { "title": "..." },
  "notionId": "abc123...",
  "url": "https://www.notion.so/..."
}
```

### Bulk Sync
```
POST /api/sync/bulk
Content-Type: application/json

{
  "tasks": [
    { "title": "Task 1", "priority": "High" },
    { "title": "Task 2", "priority": "Medium" }
  ]
}
```

### Get Sync History
```
GET /api/sync/history
```

## 🛡️ Safety Features

1. **Dry-Run Mode** (Default)
   - Set `NOTION_DRY_RUN=true`
   - All operations show preview without creating Notion pages
   - Perfect for testing integration

2. **Rate Limiting**
   - 500ms delay between API requests
   - Prevents hitting Notion's rate limits

3. **State Tracking**
   - Tracks all synced/failed tasks in `notion-sync-state.json`
   - Provides audit trail of all operations

4. **Error Handling**
   - Failed tasks logged with error details
   - Continues processing on individual failures

## 📁 Files

```
notion-mcp/
├── notion-mcp-server.js   # Main server
├── package.json           # Dependencies
├── .env.example          # Environment template
├── README.md             # This file
├── notion-sync.log       # Operation logs
└── notion-sync-state.json # State tracking
```

## 🔄 Integration with Mission Control

Add to Mission Control's task modal to sync tasks to Notion:

```javascript
// In index.html - Add "Sync to Notion" button
async function syncToNotion(task) {
    const response = await fetch('http://localhost:3001/api/sync/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: task.title,
            description: task.description,
            priority: task.priority,
            timebox: task.timebox,
            source: 'Mission Control'
        })
    });
    return response.json();
}
```

## 📊 Sync State

Check current sync status:
```bash
npm run status
```

Output:
```json
{
  "lastSync": "2026-02-10T03:15:00.000Z",
  "syncedTasks": [
    { "id": "abc123", "title": "Write music", "syncedAt": "..." }
  ],
  "totalSynced": 5,
  "failedTasks": []
}
```

## 🚦 Troubleshooting

| Issue | Solution |
|-------|----------|
| 401 Unauthorized | Check NOTION_API_KEY is valid |
| 404 Not Found | Verify NOTION_DATABASE_ID is correct |
| No pages created | Ensure NOTION_DRY_RUN=false |
| Rate limited | Increase NOTION_RATE_LIMIT_DELAY |

## 📝 Changelog

### v1.0.0 (2026-02-10) - Night Shift Sprint 3
- ✅ MCP server implementation
- ✅ Dry-run safety mode
- ✅ Single and bulk task sync
- ✅ State tracking and history
- ✅ Rate limiting built-in

---

Built during Night Shift Sprint 3 | Zeus 🦁
