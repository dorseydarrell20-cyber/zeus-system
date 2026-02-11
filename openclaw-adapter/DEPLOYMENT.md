# OpenClaw Adapter Deployment Guide

## Prerequisites

1. **Remote machine**: 10.0.0.67 (Ubuntu/Linux)
2. **PM2 installed**: `npm install -g pm2`
3. **Node.js**: v18+ recommended
4. **SSH access**: `ssh root@10.0.0.67`

## Deployment Steps

### Step 1: Clone Repository

```bash
ssh root@10.0.0.67
cd /home/zeus/clawd
git clone <repo-url> openclaw-adapter
cd openclaw-adapter
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

Create `.env` file with API keys:

```bash
cat > .env << 'EOF'
OPENCLAW_URL=http://10.0.0.214:3737
OPENCLAW_API_KEY=openclaw-api-key-2026
UNIFIED_CMD_URL=http://127.0.0.1:4747
UNIFIED_CMD_API_KEY=98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693
POLL_INTERVAL_MS=5000
PORT=3737
HOST=0.0.0.0
EOF
```

### Step 4: Create Log Directory

```bash
sudo mkdir -p /var/log/openclaw-adapter
sudo chown -R $USER /var/log/openclaw-adapter
```

### Step 5: Start with PM2

```bash
# Start the adapter
pm2 start ecosystem.config.js

# Save PM2 process list
pm2 save

# Setup PM2 startup script (runs on reboot)
pm2 startup
```

### Step 6: Verify Deployment

```bash
# Check process status
pm2 status

# View logs
pm2 logs openclaw-adapter

# Test health endpoint locally
curl http://localhost:3737/health

# Test health endpoint from remote (10.0.0.214)
ssh root@10.0.0.214 'curl http://10.0.0.67:3737/health'
```

### Step 7: Configure Firewall (if needed)

```bash
# Allow incoming connections on port 3737
sudo ufw allow 3737/tcp
sudo ufw reload
```

## Management Commands

| Command | Description |
|---------|-------------|
| `pm2 status` | Check if adapter is running |
| `pm2 logs openclaw-adapter` | View live logs |
| `pm2 restart openclaw-adapter` | Restart after config change |
| `pm2 stop openclaw-adapter` | Stop the adapter |
| `pm2 monit` | Real-time dashboard |

## Health Check

```bash
curl http://10.0.0.67:3737/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-02-11T01:30:00.000Z",
  "config": {
    "openclawUrl": "http://10.0.0.214:3737",
    "pollIntervalMs": 5000,
    "unifiedCmdUrl": "http://127.0.0.1:4747"
  },
  "stats": {
    "eventsForwarded": 0,
    "uptimeSeconds": 120
  }
}
```

## Troubleshooting

### Adapter not starting
```bash
pm2 logs openclaw-adapter --lines 50
```
Check for Node.js errors or port conflicts.

### Cannot reach health endpoint
```bash
# Verify adapter is listening
netstat -tlnp | grep 3737

# Check firewall rules
sudo ufw status
```

### Events not forwarding
```bash
# Test Unified Command connectivity
curl -X POST http://127.0.0.1:4747/api/webhook/openclaw \
  -H "Content-Type: application/json" \
  -H "X-API-Key: 98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693" \
  -d '{"event": "test", "data": {}}'
```

### Polling errors
```bash
# Test OpenClaw API directly
curl http://10.0.0.214:3737/api/session \
  -H "X-API-Key: openclaw-api-key-2026"
```

## Rollback

```bash
pm2 stop openclaw-adapter
pm2 delete openclaw-adapter
# Previous version auto-restart if using pm2-monit or systemd
```
