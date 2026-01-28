# 📓 Notion API Setup Guide

## Quick Setup

### 1. Get Your Notion API Key

1. Go to https://www.notion.so/my-integrations
2. Click "New integration"
3. Name: "Personal Ops Agent" (or similar)
4. Copy the **Internal Integration Token** (starts with `secret_`)

### 2. Share Your Database with the Integration

1. Open your Tasks database in Notion
2. Click "..." menu → "Connections" → "Add connections"
3. Select your "Personal Ops Agent" integration

### 3. Get Your Database ID

From your database URL:
`https://www.notion.so/YourWorkspace/abc123?v=456`

The Database ID is `abc123` (32 characters)

### 4. Set Environment Variables

```bash
# PowerShell
$env:NOTION_API_KEY = "secret_..."
$env:NOTION_DATABASE_ID = "abc123..."

# Or create .env file
echo 'NOTION_API_KEY=secret_...' > .env
echo 'NOTION_DATABASE_ID=abc123...' >> .env
```

### 5. Test It

```bash
# Preview (dry-run)
node scripts/notion-tasks.js --dry-run

# Actually create tasks
node scripts/notion-tasks.js
```

---

## Troubleshooting

### "401 Unauthorized"
- Check your API key is correct
- Make sure integration is added to the database

### "404 Not Found"
- Check your Database ID is correct
- Ensure the database exists and you have access

### "400 Bad Request"
- Your database might not have the required properties
- Required properties: Name, Priority, Status, Timebox, Estimate

---

## What Gets Created

| Property | Value |
|----------|-------|
| Name | Task title from daily brief |
| Priority | urgent/high/medium/low |
| Status | Not Started |
| Timebox | Quick Win / Standard Block / Deep Work / Marathon |
| Estimate | Time estimate in minutes |
| Task ID | Unique ID from daily-brief.js |

---

## Database Template

Create a database with these properties:

- **Name** (Title)
- **Priority** (Select: urgent, high, medium, low)
- **Status** (Select: Not Started, In Progress, Done)
- **Timebox** (Select: Quick Win, Standard Block, Deep Work, Marathon)
- **Estimate** (Text)
- **Task ID** (Text)
