# Mission Control

Kanban board for tracking Zeus's (AI assistant) work and Boss's (Darrell) tasks.

## Features

- **4 Columns**: Backlog, To Do, In Progress, Done
- **Drag & Drop**: Move tasks between columns
- **Task Cards**: Title, description, assignee, priority, created date
- **Assign Tasks**: Assign to Zeus (AI) or Boss (Darrell)
- **Complete Task**: Zeus can mark tasks as complete
- **Activity Feed**: Real-time feed of all task changes
- **WIP Limits**: Max 3 tasks in "In Progress"
- **localStorage**: Data persists across sessions

## Usage

### Open the Board

```bash
# Open in browser
open mission-control/index.html
# Or double-click mission-control/index.html in your file explorer
```

### Adding Tasks

1. Click **+ Add Task** in the Backlog column
2. Fill in title, description, assignee, and priority
3. Click **Add Task**

### Moving Tasks

- **Drag and drop** cards between columns
- Or let Zeus update status as he works

### Completing Tasks

- Tasks assigned to **Zeus** in "In Progress" show a **Complete Task** button
- Clicking it moves the task to Done and logs the activity

### Assignees

- **Boss (Darrell)**: Tasks for you to do
- **Zeus (AI)**: Tasks for the AI assistant to handle

## Data Storage

All data is stored in browser `localStorage`:
- Tasks: `missionControlTasks`
- Activity: `missionControlActivity`

Clear your browser cache to reset all data.

## Keyboard Shortcuts

- `ESC`: Close modal

## Tech Stack

- Vanilla HTML/CSS/JS (no build required)
- Google Fonts (Inter)
- localStorage for persistence
