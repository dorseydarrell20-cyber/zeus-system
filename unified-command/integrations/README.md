# Unified Command Integrations

## Overview
This directory contains integration modules for connecting Zeus and Hades agents to the Unified Command server.

## Zeus Client (`zeus-client.js`)

### Purpose
Real-time event client for Zeus (main agent) to process OpenClaw session events.

### Features
- WebSocket connection for real-time events
- Fallback polling mode
- Session/task statistics tracking
- Long-running task detection
- Event emission for task completions

### Usage
```javascript
const zeus = require('./integrations/zeus-client');

// Connect to Unified Command
zeus.connect();

// Listen for events
zeus.on('task.completed', (event) => {
  console.log('Task completed:', event.data.taskId);
});

zeus.on('long_running', (event) => {
  console.log('Long-running task:', event.taskId);
});

// Get current stats
const stats = zeus.getStats();
console.log(stats);

// Disconnect on shutdown
process.on('SIGINT', () => {
  zeus.disconnect();
});
```

### Environment Variables
- `UNIFIED_COMMAND_URL` - Server URL (default: http://localhost:4747)
- `UNIFIED_COMMAND_API_KEY` - API key for authentication
- `ZEUS_POLL_INTERVAL_MS` - Polling interval in ms (default: 5000)

### CLI
```bash
node integrations/zeus-client.js
```

---

## Hades Integration (`hades-integration.js`)

### Purpose
Session summary and review agent integration. Monitors completed tasks and generates digests.

### Features
- Tracks task completions with significance scoring
- Generates session summaries
- Detects timeout alerts
- Creates daily digests
- Stores summaries for review

### Usage
```javascript
const HadesIntegration = require('./integrations/hades-integration');
const zeus = require('./integrations/zeus-client');

// Connect Zeus first
zeus.connect();

// Create Hades integration with Zeus client
const hades = new HadesIntegration(zeus);

// Listen for alerts
hades.on('hades:alert', (summary) => {
  console.log('Alert:', summary.digest);
});

// Get daily digest
const digest = hades.generateDailyDigest();
console.log(digest);

// Get recent summaries
const recent = hades.getRecentSummaries(10);
```

### Environment Variables
- `HADES_SUMMARY_DIR` - Directory for summary files (default: ./session-summaries)
- `HADES_MAX_SUMMARIES` - Maximum summaries to keep (default: 100)
- `HADES_ALERT_THRESHOLD_MS` - Threshold for high-significance alerts (default: 3600000)

### CLI
```bash
node integrations/hades-integration.js
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install socket.io-client
```

### 2. Configure environment
Edit `.env` and set:
```
UNIFIED_COMMAND_URL=http://localhost:4747
UNIFIED_COMMAND_API_KEY=your-api-key
```

### 3. Start the integrations
```bash
# Run both Zeus and Hades
node integrations/zeus-client.js &

# In another terminal
node integrations/hades-integration.js
```

---

## API Reference

### Zeus Client API

| Method | Description |
|--------|-------------|
| `connect()` | Connect to Unified Command server |
| `disconnect()` | Disconnect and cleanup |
| `on(event, callback)` | Listen for events |
| `getStats()` | Get current session statistics |
| `fetchServerStats()` | Fetch latest stats from server |

### Events

| Event | Description |
|-------|-------------|
| `connected` | WebSocket connected |
| `disconnected` | WebSocket disconnected |
| `task.started` | Task started |
| `task.completed` | Task completed |
| `session.update` | Session updated |
| `long_running` | Long-running task detected |
| `timeout_alert` | Task timed out |
| `any` | Any event |

### Hades Integration API

| Method | Description |
|--------|-------------|
| `getRecentSummaries(limit)` | Get recent session summaries |
| `generateDailyDigest()` | Generate daily activity digest |
| `getSignificantEvents()` | Get high-significance events |
| `exportAll()` | Export all summaries as JSON |
| `on('hades:alert', callback)` | Listen for alerts |

---

## File Structure

```
integrations/
├── README.md           # This file
├── zeus-client.js      # Zeus event client
└── hades-integration.js # Hades session summaries

session-summaries/      # Generated summaries (created at runtime)
├── task-1234567890.json
├── task-1234567891.json
└── ...
```
