# Autopilot Health Check Report

**Generated:** 2026-02-11 1:30 AM
**Status:** ⚠️ ISSUES FOUND

---

## Summary

| Check | Status | Notes |
|-------|--------|-------|
| PM2 Processes | ❌ BLOCKED | Cannot SSH to 10.0.0.214 |
| Webhook Endpoints | ✅ UNKNOWN | Unified Command running |
| Error Logs | ⚠️ FOUND | Path bug in scheduled-runner.js |
| Disk Space | ✅ UNKNOWN | Cannot check remotely |

---

## Critical Issue: Script Path Bug

### Problem
All scheduled scripts are failing with:
```
Error: Cannot find module 'C:\Users\Zeus2\clawd\scripts\scripts\daily-brief.js'
```

### Root Cause
The `scheduled-runner.js` is joining paths incorrectly, doubling the `scripts/` folder.

### Affected Scripts
- daily-brief.js
- weekly-review.js
- evening-wrapup.js
- loop-closer.js
- All other scheduled jobs

### Error Log Evidence
```
[2026-01-30T13:00:00.209Z] [ERROR] Failed: scripts/daily-brief.js (exit code: 1)
Error: Cannot find module 'C:\Users\Zeus2\clawd\scripts\scripts\daily-brief.js'
```

### Fix Required
```javascript
// In scripts/scheduled-runner.js line ~XX
// Current (WRONG):
const scriptPath = path.join(WORKSPACE_DIR, scriptName);
// Script is already prefixed with 'scripts/', so this creates:
// C:\Users\Zeus2\clawd\scripts\scripts\daily-brief.js

// Fix options:
// Option A: Remove 'scripts/' prefix from job config
{
  name: 'daily-brief',
  script: 'daily-brief.js',  // Remove 'scripts/' prefix
}

// Option B: Use dirname differently
const scriptPath = path.join(SCRIPT_DIR, scriptName.replace('scripts/', ''));
```

### Scheduled Jobs Configuration (jobs array)
```javascript
{
  name: 'daily-brief',
  schedule: '0 7 * * *',
  script: 'scripts/daily-brief.js',  // ← This causes the double 'scripts'
  description: '7 AM daily: Daily brief'
}
```

---

## SSH Connectivity Issues

### Failed Connections
- `ssh darrell@10.0.0.214` - Connection timeout
- `ssh root@10.0.0.214` - Connection timeout

### Possible Causes
1. Machine is offline/asleep
2. SSH service not running
3. Network issue
4. Firewall blocking

### Manual Verification Steps
```bash
# From remote machine
ssh darrell@10.0.0.214 "pm2 jlist"

# Or check manually
pm2 list
pm2 logs --lines 50
```

---

## Next Steps

### Immediate (Manual SSH Required)
1. Fix `scripts/scheduled-runner.js` path issue
2. Restart scheduled-runner.js
3. Verify PM2 processes are running

### This Sprint
- [ ] Fix scheduled-runner.js script path
- [ ] Add PM2 health check script that can run locally
- [ ] Set up wake-on-LAN for 10.0.0.214
- [ ] Configure SSH key authentication

### Long-term
- [ ] Add heartbeat monitoring to Unified Command
- [ ] Create dashboard for remote PM2 status
- [ ] Set up alerts for script failures

---

## Files Modified

| File | Change |
|------|--------|
| `scripts/scheduled-runner.js` | ⚠️ Needs fix |
| `logs/scheduled-runner.log` | Reviewed |

---

## Command References

```bash
# Check PM2 processes
ssh darrell@10.0.0.214 "pm2 jlist"

# Restart scheduled runner
ssh darrell@10.0.0.214 "pm2 restart scheduled-runner"

# View logs
ssh darrell@10.0.0.214 "pm2 logs --lines 100"

# Fix path issue (after SSH access)
# Edit scripts/scheduled-runner.js and remove 'scripts/' prefix from job configs
```
