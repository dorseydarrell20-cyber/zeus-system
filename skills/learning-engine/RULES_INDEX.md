# Zeus Learning Engine Rules Index

## Quick Reference
| Rule | Category | Applied To | Priority |
|------|----------|------------|----------|
| Run `npm install` after code changes | Dependencies | All Node.js | High |
| Remove unused imports before commit | Code Quality | server.js, all JS | High |
| Add defensive schema migrations | Database | SQLite setups | Medium |
| Test path resolution on target OS | Cross-Platform | Cron jobs, APIs | High |
| **Browser Tool Hierarchy** | Web Access | All web research | **CRITICAL** |

---

## Browser & Web Access Rules

### Rule #5: Use Lowest-Risk Tool First
**Trigger:** Any web research or browsing task
**Action:** Follow tool hierarchy: Brave API → Managed Browser → Login → Chrome Extension
**Verification:** Can the task be done with current tool?

| Task | Tool to Use |
|------|-------------|
| Research, definitions, summaries | Brave API |
| Reading articles, scraping data | OpenClaw Managed Browser |
| Paywalled content | Browser Login |
| User's real context/video | Chrome Extension |

### Rule #6: Escalation Logic (Mandatory)
**Trigger:** Current tool insufficient
**Action:** Check: Brave → Managed Browser → Login → Chrome Extension
**Documentation:** Log why escalation was necessary

### Rule #7: Chrome Extension is Last Resort
**Trigger:** Any Chrome Extension use
**Action:** Only when user's real context required
**Verification:** Could this be done with a lower-level tool?

---

## Rule Details

### Rule #1: Run npm install after code changes
**Trigger:** Any change to package.json or node_modules/
**Action:** `npm install` before running server
**Verification:** `npm list <package>` shows installed

### Rule #2: Remove unused imports before commit  
**Trigger:** Copy-pasting code from other projects
**Action:** Audit `require()` statements, remove unused ones
**Verification:** `node -c server.js` passes with no warnings

### Rule #3: Add defensive schema migrations
**Trigger:** Database schema changes over time
**Action:** Wrap ALTER TABLE in try/catch to handle "column already exists"
**Pattern:**
```javascript
try { db.exec('ALTER TABLE tasks ADD COLUMN x TEXT'); } catch(e) {}
```

### Rule #4: Test path resolution on target OS
**Trigger:** Cross-platform file access (Windows/Linux)
**Action:** Provide array of fallback paths
**Pattern:**
```javascript
const paths = [windowsPath, unixPath, macPath];
const validPath = paths.find(p => fs.existsSync(p));
```

### Rule #5: Browser Tool Hierarchy (CRITICAL)
**Priority:** IMMEDIATE application to all future web tasks
**Escalation Path:**
1. Brave API (default)
2. OpenClaw Managed Browser
3. Browser Login
4. Chrome Extension (last resort)

### Rule #6: Document Escalation
**Trigger:** Any escalation to higher tool level
**Action:** Log reason in working notes
**Template:** "Escalated from [X] to [Y] because [specific reason]"

---

## Browser Rulebook

Full rules: [browser/RULEBOOK.md](browser/RULEBOOK.md)

**Key Principle:** "Start with Brave. Escalate only when blocked."

---

## Related Learning Events
- 2026-02-04: Server Startup Failures
- 2026-02-04: Browser Access Pattern Documented

## Integration
Run smoke test after any learning event:
```bash
python test_system.py
```

All systems → PASS before considering issue resolved.

## Priority Levels
- **CRITICAL**: Must follow for every relevant task
- **High**: Apply to all new code
- **Medium**: Best practice for database/paths
- **Low**: Documentation/cleanup
