# Unified Command - OpenClaw Integration

## Configuration Complete

### Environment (.env)
```
OPENCLAW_URL=http://10.0.0.67:3737
OPENCLAW_WEBHOOK_KEY=openclaw-webhook-secret-2026
SERVER_PORT=3737
SERVER_HOST=0.0.0.0

# Zeus/Hades Integrations
UNIFIED_COMMAND_API_KEY=zeus-internal-key-2026-change-me
HADES_SUMMARY_DIR=./session-summaries
```

## Integrations

### Zeus Client
Real-time event processing for the main agent.
```bash
node integrations/zeus-client.js
```

### Hades Integration
Session summaries and alerting.
```bash
node integrations/hades-integration.js
```

See [integrations/README.md](integrations/README.md) for full documentation.

## OpenClaw Webhook Configuration

To configure OpenClaw to send webhooks to this server:

### Method 1: OpenClaw Config File
Edit OpenClaw's configuration (usually `~/.openclaw/config.json` or via `openclaw config`):

```json
{
  "webhooks": {
    "enabled": true,
    "url": "http://10.0.0.214:3737/api/webhook/openclaw",
    "headers": {
      "X-API-Key": "openclaw-webhook-secret-2026"
    },
    "events": [
      "task.completed",
      "task.started",
      "task.failed"
    ]
  }
}
```

### Method 2: CLI Commands
```bash
# Enable webhook
openclaw config set webhooks.enabled true

# Set webhook URL
openclaw config set webhooks.url http://10.0.0.214:3737/api/webhook/openclaw

# Set API key header
openclaw config set webhooks.headers.X-API-Key openclaw-webhook-secret-2026

# Restart OpenClaw
openclaw gateway restart
```

### Method 3: Gateway Webhook Configuration
If OpenClaw supports webhook configuration via gateway:

```bash
openclaw gateway webhook --add \
  --url http://10.0.0.214:3737/api/webhook/openclaw \
  --events task.completed,task.started,task.failed \
  --header "X-API-Key: openclaw-webhook-secret-2026"
```

## Webhook Payload Format

OpenClaw will POST to this endpoint:

```json
{
  "event": "task.completed",
  "data": {
    "output": "...",
    "taskId": "..."
  },
  "taskId": "..."
}
```

Headers required:
- `Content-Type: application/json`
- `X-API-Key: openclaw-webhook-secret-2026`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhook/openclaw` | Receive OpenClaw webhooks |
| GET | `/api/tasks` | Get all task history |
| GET | `/api/health` | Health check |

## Running the Server

```bash
cd unified-command
npm install
npm start
```

## Testing

```bash
# Test health endpoint
curl http://localhost:3737/api/health

# Test webhook (simulate OpenClaw)
curl -X POST http://localhost:3737/api/webhook/openclaw \
  -H "Content-Type: application/json" \
  -H "X-API-Key: openclaw-webhook-secret-2026" \
  -d '{"event": "task.completed", "data": {"output": "Test output"}, "taskId": "test-123"}'
```
