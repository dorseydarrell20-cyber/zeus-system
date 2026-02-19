# Zeus System

AI-orchestrated personal operating system.

## What This Is

A personal AI agent ecosystem that:
- **Builds** things autonomously (Night Shift)
- **Manages** tasks and projects
- **Tracks** progress and streaks
- **Searches** all your knowledge (Second Brain)
- **Connects** to Notion for task management

## Quick Start

```bash
# Clone the repo
git clone https://github.com/dorseydarrell20-cyber/zeus-system.git
cd zeus-system

# Install dependencies
npm install

# Start Mission Control dashboard
node zeus/server.js

# Access at http://localhost:8080
```

## Features

### 🚀 Mission Control Dashboard
Real-time view of what Zeus is building, planning, and completing.

### 🤖 Agent Monitoring
Track Zeus, Planner, Builder, Operator, and Night Shift agents.

### 🧠 Second Brain
Global search across 328 files, 211K words, 1,285 tags.

### 📋 Notion Integration
Syncs with your Notion Tasks database for personal task management.

### 🌙 Night Shift
Autonomous build system that works while you sleep. 37/37 sprint streak.

## Architecture

```
Zeus (Orchestrator)
  → Planner (Strategy)
  → Builder (Code)
  → Operator (Scheduling)
  → Night Shift (Automated builds)
```

## Files

| Path | Purpose |
|------|---------|
| `zeus/server.js` | Main HTTP server + API |
| `mission-control/` | Dashboard UI |
| `zeus/scripts/second-brain/` | Global search indexer |
| `zeus/scripts/brief/` | Daily Brief generator |
| `openclaw-adapter/` | OpenClaw polling adapter |

## For Other Agents

This repo is designed for handoff. Clone and continue:

```bash
git clone https://github.com/dorseydarrell20-cyber/zeus-system.git
npm install
node zeus/server.js
```

All context is preserved in `memory/` and `MEMORY.md`.
