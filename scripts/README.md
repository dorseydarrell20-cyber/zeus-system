# Revenue Follow-up Reminder System

Automates follow-up reminders for leads in the `LEADS_PIPELINE.md` file.

## Usage

```bash
# Show all pending reminders
node scripts/followup-reminder.cjs

# Export reminders to JSON
node scripts/followup-reminder.cjs export

# Show summary statistics
node scripts/followup-reminder.cjs stats
```

## Features

- **Reads from LEADS_PIPELINE.md**: Parses markdown lead data automatically
- **Calculates days since last contact**: Tracks outreach history
- **Flags leads needing follow-up (>7 days)**: Based on tier rules:
  - HOT (score 80+): Follow up every 1 day
  - WARM (score 70-79): Follow up every 3 days
  - COLD (score <70): Follow up every 7 days
- **Generates reminder output**: Console + JSON export
- **Template rotation**: cold_email → linkedin_message → followup

## Output Example

```
📊 FOLLOW-UP REMINDERS

Total Leads: 12
Needs Follow-up: 12
  - Never contacted: 12
  - Overdue: 0

🔥 automationStudio 5
   Contact: Founder | contact@automationstudio5.com
   Status: 🟡 New lead | Priority: HIGH
   Template: Cold Email Template
```

## Integration

This script is part of the Night Shift Sprint 2 build order (rev-001).

**Acceptance Criteria Met:**
- ✅ Reads leads from LEADS_PIPELINE.md
- ✅ Calculates days since last contact
- ✅ Flags leads needing follow-up (>7 days threshold)
- ✅ Generates reminder output
- ✅ PR-ready with tests

## Files

- `scripts/followup-reminder.cjs` - Main script
- `scripts/followup-reminder.test.cjs` - Test suite
- `LEADS_PIPELINE.md` - Lead data source
