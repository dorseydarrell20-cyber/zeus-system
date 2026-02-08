# Learning Event: Server Startup Failures
**Date:** 2026-02-04
**Duration:** ~45 minutes of troubleshooting
**Severity:** Medium

## What Happened
Mission Control server failed to start 5+ times during deployment:
1. Missing `better-sqlite3` module
2. Required non-existent `./db` module
3. SQLite schema mismatch (missing columns)
4. Cron jobs path not found on Windows

## Why It Happened
- Module dependencies not in package.json
- Code copied from another project without removing unused imports
- Database schema evolved but no migration logic
- Hardcoded Unix-style paths without Windows fallback

## Impact
- ~45 minutes of development time lost
- User frustration with repeated "copy-paste-restart" cycle
- Lost context switching between troubleshooting sessions

## Extracted Rule #1
**Always run `npm install` after code changes in Node.js projects**

Applied to: All Node.js projects
Verification: `npm list better-sqlite3` returns package

## Extracted Rule #2  
**Remove unused imports before committing**

Applied to: server.js, all JS files
Verification: Linting passes, no "require not found" errors

## Extracted Rule #3
**Add defensive schema migrations in database initialization**

Applied to: Any SQLite database setup
Code pattern:
```javascript
try { db.exec('ALTER TABLE...'); } catch(e) {}
```

## Extracted Rule #4
**Test path resolution on target OS before deploying**

Applied to: Cron jobs, file watchers, API endpoints
Code pattern:
```javascript
const paths = [
    path.join(process.env.APPDATA, '.openclaw/cron/jobs.json'),
    'C:\\Users\\Zeus2\\.openclaw\\cron\\jobs.json',
    '/home/zeus1/.openclaw/cron/jobs.json'
];
```

## Patches Applied
- [x] Added migration logic to server.js
- [x] Fixed path resolution for Windows
- [x] Removed unused `./db` require

## Smoke Test
```bash
npm list better-sqlite3
node -c server.js  # Syntax check
python test_system.py  # Full integration test
```

## Prevention Status
✅ Rules extracted and documented
✅ Patches applied
✅ Smoke test passing

## Future Prevention
Add pre-commit hook that:
1. Runs `npm install` if package.json changed
2. Runs `node -c` for syntax check
3. Verifies all require() paths exist
