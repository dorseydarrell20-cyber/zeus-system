# Mission Control

Unified dashboard for all operations - tasks, revenue pipeline, music sessions, and cron automation.

## Features

- **Dashboard** - Overview of all systems with quick stats
- **Tasks** - Kanban board for task management (syncs with DAILY_BRIEF.md)
- **Leads** - Revenue pipeline with hot/warm lead tracking
- **Music** - Weekly session tracker and progress
- **Automation** - Cron job monitoring and status

## Usage

Open `index.html` in a browser:

```bash
# Option 1: Direct file open
open mission-control/index.html

# Option 2: Serve locally
cd mission-control
npx serve .
```

## Auto-Sync

The dashboard auto-refreshes every 30 seconds, or click "Sync Now" to update manually.

## Data Sources

- Tasks: `DAILY_BRIEF.md`
- Leads: `LEADS_PIPELINE.md`  
- Music: `MUSIC_SESSION.md`
- Cron: OpenClaw cron jobs (mock data - needs API integration)

## File Structure

```
mission-control/
├── index.html          # Main dashboard
├── server.js           # Optional local server
├── config.js           # Configuration
└── README.md          # This file
```
