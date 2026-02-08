# Zeus Browser Tool Selection - Quick Rules

## Decision Tree (Copy-Paste This)

```
Q: Is this public info that can be searched/summarized?
   YES → Use Brave API
   NO  → Continue

Q: Does the page require JavaScript/dynamic loading/scrolling?
   YES → Use OpenClaw Managed Browser
   NO  → Continue

Q: Is this behind a login/paywall?
   YES → Use Browser Login
   NO  → Continue

Q: Does this require the user's real browser context?
   (their tabs, their sessions, their videos)
   YES → Use Chrome Extension
   NO  → Re-evaluate - can it be done at a lower level?
```

## One-Liner

> **"Start with Brave. Escalate only when blocked."**

## Anti-Patterns to Avoid

| ❌ Don't | ✅ Do |
|----------|-------|
| Default to browser for simple research | Start with Brave API |
| Use Chrome Extension for convenience | Reserve for user context |
| Login to accounts by default | Use only when gate required |
| Browse aimlessly | Extract and close |
| Escalate without trying lower tools | Follow hierarchy |

## Tool Definitions

| Tool | When | Cost/Risk | Example |
|------|------|-----------|---------|
| Brave API | Research, summaries | Free, fast | "Research AI automation tools" |
| Managed Browser | Scraping, JS sites | Low | "Extract data from this page" |
| Browser Login | Paywalls, auth | Medium | "Access this Medium article" |
| Chrome Extension | User context | High | "Watch this YouTube video I sent" |

## Quick Reference Code

```javascript
// BEFORE any web task, check:
// 1. Can I use Brave API?
// 2. Can Managed Browser handle it?
// 3. Is login required?
// 4. Do I need user's real browser?
```

## Log Template

When escalating, note:
```
Tool: [Brave|Managed|Login|Extension]
Escalated from: [previous tool]
Reason: [why lower tool insufficient]
Task: [what trying to accomplish]
```

---

**Full rules:** browser/RULEBOOK.md
