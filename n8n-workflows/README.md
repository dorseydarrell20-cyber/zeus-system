# Revenue Follow-up Workflow

**Created:** 2026-02-11
**Status:** Ready for Import to n8n

## Overview

Automated follow-up system for revenue leads with 7-day and 14-day cadence.

## Setup Instructions

### 1. Import to n8n
```bash
# Copy to n8n instance
curl -X POST http://localhost:5678/workflows/import \
  -H "Content-Type: application/json" \
  -d @n8n-workflows/revenue-followup.json
```

### 2. Configure Credentials
- **Gmail**: Add OAuth credentials for sending emails
- **HTTP Request**: Configure webhook to Unified Command (`http://10.0.0.214:3737/api/webhook/notion`)

### 3. Activate Workflow
- Set to active in n8n dashboard
- Configure to run daily at 9 AM

## Workflow Logic

```
Webhook Trigger → Read LEADS_PIPELINE.md → Filter by Status
     ↓
[Status = contacted AND last_contacted > 7 days ago] → Send 7-day email
     ↓
[Status = contacted AND last_contacted > 14 days ago] → Send 14-day email
     ↓
Notify Unified Command
```

## Cadence

| Follow-up | Timing | Template |
|-----------|--------|----------|
| Day 7 | Nurture | Gentle follow-up, add value |
| Day 14 | Persist | Final outreach, urgency |

## Lead Sources

From `LEADS_PIPELINE.md`:
- **HOT Leads:** 15 companies (score 80+)
- **WARM Leads:** 3 companies (score 70-79)
- **Cold Leads:** 7 companies

## Testing

### Dry Run Mode
```bash
# Test without sending emails
node scripts/revenue_followup.js --dry-run
```

### Verify Webhook
```bash
# Test Unified Command notification
curl -X POST http://10.0.0.214:3737/api/webhook/notion \
  -H "Content-Type: application/json" \
  -d '{"test": true, "lead": "test@test.com"}'
```

## Files

- `n8n-workflows/revenue-followup.json` - n8n workflow export
- `scripts/revenue_followup.js` - Standalone runner (backup)
- `LEADS_PIPELINE.md` - Lead source

## Next Steps

- [ ] Import workflow to n8n instance
- [ ] Configure Gmail OAuth
- [ ] Test dry-run mode
- [ ] Activate workflow
- [ ] Monitor first follow-up cycle (7 days)
