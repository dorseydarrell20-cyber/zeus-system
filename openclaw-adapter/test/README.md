# OpenClaw Adapter Tests

## Running Tests

```bash
# Run all tests
node test/adapter.test.js

# Run with mock servers
node test/integration.test.js
```

## Test Coverage

### Unit Tests
- `adapter.test.js` - Core adapter functionality
  - Health endpoint validation
  - Status endpoint validation
  - Configuration verification
  - Uptime tracking
  - Session state tracking
  - Event forwarding setup

### Integration Tests
- `integration.test.js` - Full workflow tests
  - Poll detection
  - Event forwarding to Unified Command
  - Session change detection
  - Task state change detection

## Test Configuration

```json
{
  "OPENCLAW_URL": "http://10.0.0.214:3737",
  "OPENCLAW_API_KEY": "openclaw-api-key-2026",
  "UNIFIED_CMD_URL": "http://127.0.0.1:4747",
  "UNIFIED_CMD_API_KEY": "98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693",
  "POLL_INTERVAL_MS": 5000
}
```
