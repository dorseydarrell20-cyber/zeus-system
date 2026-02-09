# Notion Task Sync - MCP Integration

Bi-directional sync between Daily Brief tasks and Notion Tasks database.

## Files

| File | Purpose |
|------|---------|
| `notion-sync.js` | Main sync script (MCP-ready) |
| `mcp-handler.js` | MCP protocol handler for tool integration |
| `notion-sync.bat` | Windows quick-run script |
| `.notion-sync-state.json` | Sync state tracking |

## Features

### Push Mode
- Reads `NOTION_TASKS.md` from Daily Brief output
- Creates pages in Notion Tasks database
- Tracks pushed tasks to avoid duplicates
- Supports dry-run preview

### Pull Mode
- Queries Notion database for incomplete tasks
- Generates local task file: `NOTION_PULLED_TASKS.md`
- Maintains sync state for incremental updates

### MCP Integration
- Compatible with Model Context Protocol
- Can be called as a tool from Claude/AI agents
- Structured JSON output for automation

## Prerequisites

```bash
export NOTION_API_KEY="secret_your_api_key"
export NOTION_DATABASE_ID="your_database_id"
```

## Usage

### Push local tasks to Notion
```bash
node notion-sync.js --push
node notion-sync.js --push --dry-run  # Preview only
```

### Pull tasks from Notion
```bash
node notion-sync.js --pull
node notion-sync.js --pull --dry-run  # Preview only
```

### Check sync status
```bash
node notion-sync.js --status
```

### Windows quick run
```bash
notion-sync.bat --push
```

## MCP Tool Integration

Call from AI agents:
```javascript
// Push tasks
await tools.notion_sync({ action: 'push', dryRun: false })

// Pull tasks  
await tools.notion_sync({ action: 'pull', dryRun: true })

// Get status
await tools.notion_sync({ action: 'status' })
```

## Notion Database Setup

Your Notion Tasks database needs these properties:

| Property | Type | Options |
|----------|------|---------|
| Name | Title | - |
| Priority | Select | urgent, high, medium, low |
| Status | Select | Not Started, In Progress, Done |
| Timebox | Select | Deep Work, Standard Block, Quick |
| Estimate | Text | - |
| Task ID | Text | - |

## Sync Flow

```
Daily Brief (NOTION_TASKS.md)
         ↓ [push]
    Notion Database
         ↓ [pull]
NOTION_PULLED_TASKS.md
```

## State Tracking

Sync state is stored in `.notion-sync-state.json`:
```json
{
  "lastPush": "2026-02-09T01:00:00.000Z",
  "lastPull": "2026-02-08T12:00:00.000Z",
  "pushedTasks": ["task-001", "task-002"],
  "pulledTasks": ["abc123", "def456"]
}
```

---
Generated during Night Shift Sprint 2
