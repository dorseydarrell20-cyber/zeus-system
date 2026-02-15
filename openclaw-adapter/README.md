# OpenClaw Polling Adapter

Polling adapter that bridges OpenClaw Gateway events to the Unified Command server — an alternative to blocked webhook configuration.

## Quick Start

```bash
# Install dependencies
npm install

# Run tests
npm test

# Start development
npm run dev

# Start production
npm start
```

## Configuration

| Environment Variable | Default | Description |
|---------------------|---------|-------------|
| `OPENCLAW_URL` | `http://10.0.0.214:3737` | OpenClaw API endpoint |
| `OPENCLAW_API_KEY` | `openclaw-api-key-2026` | API authentication |
| `UNIFIED_CMD_URL` | `http://127.0.0.1:4747` | Webhook target |
| `UNIFIED_CMD_API_KEY` | *(required)* | Target API key |
| `POLL_INTERVAL_MS` | `5000` | Polling frequency |
| `PORT` | `3737` | HTTP server port |
| `HOST` | `0.0.0.0` | Bind address |

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full setup instructions.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for system design.

## Health Check

```bash
curl http://localhost:3737/health
```

## License

MIT
