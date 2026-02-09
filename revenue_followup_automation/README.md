# Revenue Follow-up Automation

Automated lead follow-up reminder system for the revenue pipeline.

## Files

| File | Purpose |
|------|---------|
| `followup-scheduler.js` | Main automation script |
| `followup-tracker.json` | Lead contact history database |
| `run-followups.bat` | Windows quick-run script |

## Features

- **Auto-detection**: Reads from `LEADS_PIPELINE.md` for lead list
- **Smart scheduling**: Different intervals by section (HOT: 3 days, WARM: 7 days, COLD: 14 days)
- **Follow-up variations**: 3 different email templates to prevent fatigue
- **Attempt tracking**: Tracks how many times you've followed up
- **Logging**: Appends generated drafts to `revenue-tracker.md`

## Usage

### Check what's due
```bash
node followup-scheduler.js --check
```

### Run all pending follow-ups
```bash
node followup-scheduler.js
```

### Add a lead manually to tracker
```bash
node followup-scheduler.js --add "Lead Name" --days 7
```

### Windows quick run
```bash
run-followups.bat
```

## Follow-up Schedule

| Section | Interval | Description |
|---------|----------|-------------|
| HOT | Every 3 days | High-score leads, urgent follow-up |
| WARM | Every 7 days | Medium engagement |
| COLD | Every 14 days | Low priority, gentle reminders |

## Email Templates

1. **First follow-up**: Availability, value proposition, call to action
2. **Second follow-up**: Case study, social proof
3. **Third follow-up**: Final check-in, low-pressure close

## Integration

To run automatically via cron/n8n:
```bash
# n8n workflow trigger
node /path/to/followup-scheduler.js
```

## Output

Generated follow-up drafts are appended to:
```
/revenue-tracker.md
```

---
Generated during Night Shift Sprint 2
