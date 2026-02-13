# Notion Tasks Database Schema

## Overview
This document defines the schema for the Notion Tasks database used by the Personal OS for task synchronization.

## Database Structure

### Properties

| Property Name | Type | Options | Description |
|--------------|------|---------|-------------|
| Name | Title | - | Task title/name |
| Status | Select | `Not Started`, `In Progress`, `Done`, `Blocked`, `Waiting` | Task status |
| Priority | Select | `High`, `Medium`, `Low` | Task priority level |
| Due Date | Date | - | Task due date |
| Assignee | Person | - | Who the task is assigned to |
| Tags | Multi-select | Custom | Categories and labels |
| Project | Relation | - | Link to Projects database |
| Subtasks | Relation | - | Link to Subtasks database |
| Notes | Rich Text | - | Additional notes and details |
| Estimate | Number | - | Estimated hours for task |
| Actual | Number | - | Actual hours spent |
| Created | Date | - | When task was created |
| Updated | Date | - | When task was last updated |
| Source | Select | `Manual`, `Claude`, `Notion`, `Email` | Task origin |

### Status Workflow

```
Not Started → In Progress → Done
                ↓
            Blocked ←→ Waiting
```

### Priority Guidelines

- **High**: Revenue-critical, deadlines < 24h, blocking others
- **Medium**: Normal tasks, no urgent deadlines
- **Low**: Nice-to-have, backlog items, research

## Example Task Entry

```json
{
  "id": "task-001",
  "properties": {
    "Name": {
      "title": [{ "text": { "content": "Build revenue follow-up system" } }]
    },
    "Status": { "select": { "name": "In Progress" } },
    "Priority": { "select": { "name": "High" } },
    "Due Date": { "date": { "start": "2026-02-15" } },
    "Tags": { "multi_select": [{ "name": "automation" }, { "name": "revenue" }] },
    "Estimate": { "number": 4 },
    "Source": { "select": { "name": "Claude" } }
  }
}
```

## MCP Server Integration

### Required Capabilities

1. **Query Tasks** - Fetch tasks by filter (status, priority, due date)
2. **Create Task** - Add new task with all properties
3. **Update Task** - Modify task properties
4. **Archive Task** - Soft delete (move to archive)

### API Endpoints (MCP)

```
/tasks/list      - List tasks with filters
/tasks/create   - Create a new task
/tasks/update   - Update task properties
/tasks/delete   - Archive a task
/tasks/get/:id  - Get single task
```

### Dry-Run Mode

When enabled:
- All operations log instead of execute
- Preview changes without modifying Notion
- Return mock responses with planned actions

## Validation Rules

1. Title is required
2. Status must be valid select option
3. Priority must be valid select option
4. Due date must be valid ISO date string
5. Estimate must be positive number (if provided)

## Sync Strategy

### One-Way Sync (Current)

```
Local → Notion
- All local task changes push to Notion
- Notion changes require manual sync back
- Simpler, less conflict-prone
```

### Two-Way Sync (Future)

```
Local ↔ Notion
- Bidirectional sync with conflict resolution
- Timestamp-based merge strategy
- Requires more complex handling
```

## Related Databases

- **Projects**: Parent container for tasks
- **Subtasks**: Child items under tasks
- **TimeLogs**: Time entries linked to tasks
