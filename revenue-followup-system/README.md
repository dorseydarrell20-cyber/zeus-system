# Revenue Outreach Follow-up System

Automated follow-up reminder system for lead nurturing.

## Overview

This system tracks leads and automatically identifies which ones need follow-up based on configurable intervals. It supports dry-run mode for safe testing before enabling live notifications.

## Quick Start

```bash
# Run in dry-run mode (default)
node scripts/followup-system.js

# Run in live mode (will send actual notifications)
node scripts/followup-system.js --live
```

## Configuration

Edit `config/followup-config.json` to customize:

| Setting | Description | Default |
|---------|-------------|---------|
| `intervals` | Days to wait between follow-ups | [3, 7, 14] |
| `dryRun` | Enable safe testing mode | true |
| `maxFollowups` | Maximum follow-ups per lead | 3 |

## Lead Database

Leads are stored in `leads.json` with the following structure:

```json
{
    "id": "lead-001",
    "name": "Lead Name",
    "email": "lead@example.com",
    "company": "Company Name",
    "topic": "Initial outreach topic",
    "interest": "What they're interested in",
    "lastContactDate": "2026-02-01T10:00:00Z",
    "followupsCompleted": 0,
    "status": "warm" // warm, cold, converted, lost
}
```

## Workflow

1. **Daily Execution**: Run the script daily to check for leads due follow-up
2. **Dry-Run First**: Always test with dry-run mode first
3. **Review Output**: Check which leads are flagged for follow-up
4. **Go Live**: Run with `--live` flag to send actual notifications
5. **Track Progress**: System logs all activities to `logs/followup-log.json`

## Integration Points

### Notion Integration (planned)
```javascript
// Future: Load leads from Notion database
const leads = await notionDatabase.query({
    filter: {
        property: "Status",
        select: { equals: "Warm" }
    }
});
```

### Email Integration (planned)
```javascript
// Future: Send via SendGrid/SMTP
await emailProvider.send({
    to: lead.email,
    subject: generatedMessage.subject,
    body: generatedMessage.body
});
```

## Cron Scheduling

Add to your crontab for automatic daily execution:

```bash
# Run daily at 9 AM
0 9 * * * cd /path/to/revenue-followup-system && node scripts/followup-system.js
```

## Files

```
revenue-followup-system/
├── config/
│   └── followup-config.json    # Configuration settings
├── scripts/
│   └── followup-system.js      # Main execution script
├── leads.json                  # Lead database (sample data)
├── logs/
│   └── followup-log.json       # Execution logs
└── README.md                   # This file
```

## Accept Criteria Checklist

- [x] Follow-up reminder logic implemented
- [x] Configurable intervals (3/7/14 days)
- [x] Dry-run mode for safety
- [x] README with usage instructions

## Next Steps

1. Integrate with Notion Task Sync (sys-001 dependency)
2. Add email provider integration (SendGrid/SMTP)
3. Add Slack notification support
4. Create PR for review
