# OpenClaw Polling Adapter - Architecture

## Problem Statement
OpenClaw's root-level `webhooks` configuration key is not recognized (even at v2026.2.9), blocking direct webhook delivery.

## Solution: Polling Adapter

```
┌─────────────────┐         ┌──────────────────────┐         ┌─────────────────────┐
│  OpenClaw       │         │  Polling Adapter     │         │  Unified Command    │
│  Gateway        │◄────────│  (10.0.0.67:3737)    │────────►│  Server             │
│  (10.0.0.214)   │  HTTP   │                      │  HTTP   │  (127.0.0.1:4747)   │
│  :3737          │         │  Polls every 5s      │         │                     │
└─────────────────┘         └──────────────────────┘         └─────────────────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │  Health Check    │
                         │  GET /health     │
                         └──────────────────┘
```

## Components

### 1. OpenClaw Gateway (10.0.0.214:3737)
- Source of truth for sessions and tasks
- Exposes REST API endpoints:
  - `GET /api/session` - Current session info
  - `GET /api/tasks` - List of tasks with status

### 2. Polling Adapter (10.0.0.67:3737)
- Runs as PM2-managed process
- Polls OpenClaw API every 5 seconds
- Detects state changes:
  - Session updates
  - Task started/completed/failed
  - Task status changes
- Forwards events to Unified Command
- Exposes health endpoint for monitoring

### 3. Unified Command Server (127.0.0.1:4747)
- Receives webhook events from adapter
- Stores in memory (future: persistent storage)
- Available endpoints:
  - `POST /api/webhook/openclaw` - Receive events
  - `GET /api/tasks` - Query task history
  - `GET /health` - Server health

## Data Flow

1. Adapter polls `GET http://10.0.0.214:3737/api/session`
2. Adapter polls `GET http://10.0.0.214:3737/api/tasks`
3. Compares with last known state
4. If changes detected → POST to `http://127.0.0.1:4747/api/webhook/openclaw`
5. Unified Command processes and stores event

## State Tracking

- **Session State**: Full session object comparison
- **Task State**: Per-task status tracking with Map
- **Cleanup**: Completed/failed tasks removed from tracking after forwarding

## Configuration

| Variable | Adapter Default | Description |
|----------|----------------|-------------|
| OPENCLAW_URL | http://10.0.0.214:3737 | OpenClaw API endpoint |
| OPENCLAW_API_KEY | openclaw-api-key-2026 | API key for OpenClaw |
| UNIFIED_CMD_URL | http://127.0.0.1:4747 | Unified Command webhook URL |
| UNIFIED_CMD_API_KEY | (from .env) | API key for Unified Command |
| POLL_INTERVAL_MS | 5000 | Polling interval in milliseconds |
| PORT | 3737 | Adapter HTTP server port |
| HOST | 0.0.0.0 | Adapter bind address |

## Future Enhancements

- [ ] Persistent event storage (Supabase)
- [ ] Multi-machine dashboard support
- [ ] Alerting on adapter downtime
- [ ] Configurable polling intervals per event type
- [ ] WebSocket push to clients instead of polling
