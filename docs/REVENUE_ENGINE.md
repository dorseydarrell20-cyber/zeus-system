# REVENUE ENGINE - Lead Research & Outreach Automation

## What This Does

1. **Lead Research** - Daily research for AI automation prospects
2. **Outreach Drafts** - Generates personalized outreach templates
3. **Follow-up Reminders** - Tracks and reminds about pending leads
4. **CRM Logging** - Logs everything to Notion

## Files

- `scripts/revenue-leads.js` - Lead research and outreach
- `scripts/revenue-followup.js` - Follow-up tracking
- `data/leads.json` - Lead database
- `templates/outreach-ai-automation.md` - Outreach template

## Usage

```bash
# Research leads for today
node scripts/revenue-leads.js --research

# Generate outreach draft
node scripts/revenue-leads.js --draft "Company Name"

# Check follow-ups due
node scripts/revenue-followup.js

# Sync to Notion CRM
node scripts/revenue-leads.js --sync
```

## Target Client Profile

**Ideal Client:**
- Small business or solo founder
- Uses manual processes (spreadsheets, copy-paste)
- Has 2-10 employees
- Spending $500+/mo on manual work

**Offer:**
- AI Automation Setup: $500-1500
- Monthly Maintenance: $100-300

## Lead Research Sources

- Indie Hackers (product launches)
- Product Hunt (new tools)
- Twitter/X (founder posts about "wasting time on...")
- Reddit (r/smallbusiness, r/entrepreneur)
- Local business directories

## Outreach Template

```
Subject: [Company Name] - Quick question about [specific pain point]

Hi [Name],

I noticed [specific observation about their business] and [pain point they're likely experiencing].

I help [similar companies] automate [specific process], saving them [X hours/week or $X/month].

Would you be open to a 15-min call to see if it could help [Company Name]?

Best,
[Your Name]
```

## Follow-up Cadence

1. Initial outreach (day 0)
2. First follow-up (day 3)
3. Second follow-up (day 7)
4. Final follow-up (day 14)
5. Archive (no response)

## Success Metrics

- Leads added per week
- Response rate
- Meetings booked
- Deals closed
- Revenue generated
