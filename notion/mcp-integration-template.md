# Notion MCP Integration Template

**Created:** 2026-02-08
**Purpose:** Standardized integration pattern for Notion API via MCP (Model Context Protocol)

---

## Current Notion Setup

### Database Structure

| Database | Purpose | Key Fields |
|----------|---------|------------|
| Tasks | Personal task management | Status, Priority, Due Date, Project |
| Projects | Active project tracking | Status, Budget, Timeline, Owner |
| Weekly Plan | Weekly priorities | Focus Area, Outcomes, Blockers |
| Daily Brief | Daily execution | Top 3, Deep Work, Decisions |
| Revenue Pipeline | Lead tracking | Score, Status, Last Contact, Budget |

### MCP Integration Points

The following Notion databases are candidates for MCP automation:
- ✅ Tasks database (read/write)
- ✅ Revenue Pipeline (read/update)
- ⏳ Weekly Plan (read only)
- ⏳ Daily Brief (read only)

---

## MCP Integration Checklist

### Pre-Integration
- [ ] Notion API key stored securely (environment variable: `NOTION_API_KEY`)
- [ ] Database IDs identified for all target databases
- [ ] MCP server configured with Notion plugin
- [ ] Rate limits understood (3 requests/second max)
- [ ] Caching strategy defined (avoid redundant API calls)

### Database Mapping
- [ ] Field types verified (text, select, date, relation)
- [ ] Select options mapped (status values, priority levels)
- [ ] Required fields identified for create operations
- [ ] Page structure defined for each database

### Safety Checks
- [ ] Dry-run mode implemented for all write operations
- [ ] Rollback procedure documented
- [ ] Test database created for validation
- [ ] API key permissions minimized (Principle of Least Privilege)

---

## Example MCP JSON Payloads

### Create Task

```json
{
  "parent": {
    "database_id": "${NOTION_TASKS_DB_ID}"
  },
  "properties": {
    "Name": {
      "title": [
        {
          "text": {
            "content": "Revenue follow-up: ${leadName}"
          }
        }
      ]
    },
    "Status": {
      "select": {
        "name": "Ready"
      }
    },
    "Priority": {
      "select": {
        "name": "High"
      }
    },
    "Due Date": {
      "date": {
        "start": "${nextDate}"
      }
    },
    "Tags": {
      "multi_select": [
        {
          "name": "revenue"
        },
        {
          "name": "outreach"
        }
      ]
    },
    "Description": {
      "rich_text": [
        {
          "text": {
            "content": "Follow-up email for ${leadEmail}"
          }
        }
      ]
    }
  }
}
```

### Update Lead Status

```json
{
  "page_id": "${leadPageId}",
  "properties": {
    "Status": {
      "select": {
        "name": "Follow-up Scheduled"
      }
    },
    "Last Contact": {
      "date": {
        "start": "${currentDate}"
      }
    },
    "Notes": {
      "rich_text": [
        {
          "text": {
            "content": "${followUpNotes}"
          }
        }
      ]
    }
  }
}
```

### Query Tasks by Status

```json
{
  "database_id": "${NOTION_TASKS_DB_ID}",
  "filter": {
    "and": [
      {
        "property": "Status",
        "select": {
          "does_not_equal": "Done"
        }
      },
      {
        "property": "Priority",
        "select": {
          "equals": "High"
        }
      }
    ]
  },
  "sorts": [
    {
      "property": "Due Date",
      "direction": "ascending"
    }
  ]
}
```

---

## Integration Scripts Pattern

### Template: notion-query.js

```javascript
/**
 * Notion MCP Query Template
 * Query tasks database with filters
 */

const { MCPClient } = require('@anthropic-ai/mcp');

async function queryTasks(filter = {}) {
  const mcp = new MCPClient({
    server: 'notion',
    apiKey: process.env.NOTION_API_KEY
  });

  const result = await mcp.call('notion_query_database', {
    database_id: process.env.NOTION_TASKS_DB_ID,
    filter: filter,
    page_size: 100
  });

  return result.results;
}

// Usage: queryTasks({ property: 'Status', select: { equals: 'Ready' } })
```

### Template: notion-create.js

```javascript
/**
 * Notion MCP Create Template
 * Create page in specified database with dry-run option
 */

const { MCPClient } = require('@anthropic-ai/mcp');

async function createPage(databaseId, properties, dryRun = true) {
  const payload = {
    parent: { database_id: databaseId },
    properties
  };

  if (dryRun) {
    console.log('🧪 DRY RUN - Would create:', JSON.stringify(payload, null, 2));
    return { status: 'dry-run', payload };
  }

  const mcp = new MCPClient({
    server: 'notion',
    apiKey: process.env.NOTION_API_KEY
  });

  return await mcp.call('notion_create_page', payload);
}
```

---

## Environment Variables Required

```bash
# .env file (never commit to git)
NOTION_API_KEY=secret_your_notion_integration_key
NOTION_TASKS_DB_ID=your_tasks_database_id
NOTION_PROJECTS_DB_ID=your_projects_database_id
NOTION_WEEKLY_DB_ID=your_weekly_plan_database_id
NOTION_DAILY_DB_ID=your_daily_brief_database_id
NOTION_REVENUE_DB_ID=your_revenue_pipeline_id
```

---

## Error Handling

| Error Code | Meaning | Recovery |
|------------|---------|----------|
| 429 | Rate limited | Wait 1s, retry with exponential backoff |
| 400 | Invalid request | Validate payload structure |
| 401 | Unauthorized | Check API key validity |
| 404 | Not found | Verify database/page IDs |

---

## Next Steps

1. **Immediate:** Configure `NOTION_API_KEY` in environment
2. **Short-term:** Create test database for MCP validation
3. **Mid-term:** Implement daily-brief → tasks sync
4. **Long-term:** Full revenue pipeline automation

---

*Template generated by Night Shift Sprint 2*
*Location: notion/mcp-integration-template.md*
