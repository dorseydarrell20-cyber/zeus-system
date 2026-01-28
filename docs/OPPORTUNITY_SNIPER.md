# OPPORTUNITY SNIPER - Keyword Monitoring for Leads

## What It Does

Monitors keywords across sources to identify business opportunities:
- Scans Twitter/X, Reddit, Indie Hackers, Hacker News
- Scores leads by intent and pain indicators
- Generates daily digest with recommended actions
- Flags outlier content

## Usage

```bash
# Daily run
node scripts/opportunity-sniper.js

# Custom timebox (minutes)
node scripts/opportunity-sniper.js --timebox 60

# Output file
cat OPPORTUNITY_SNIPER.md
```

## Keywords Tracked

### High Intent (30 pts each)
- "need help with AI"
- "hiring AI consultant"
- "too much manual work"
- "spreadsheet burnout"
- "automation setup"
- "business owner tired of"

### Medium Intent (15 pts each)
- "AI automation"
- "n8n automation"
- "vibecoding"
- "AI founder"
- "no-code automation"

### Pain Indicators (+10 pts)
- tired, burnout, wasting, hours, manual, repetitive, boring

### Action Indicators (+10 pts)
- need, want, looking for, hiring, help

## Lead Scoring (0-100)

| Score | Rating | Action |
|-------|--------|--------|
| 70+ | 🔥 Hot | Immediate outreach |
| 50-69 | 🟡 Warm | Draft follow-up |
| <50 | ⚪ Cold | Monitor only |

## Output Format

OPPORTUNITY_SNIPER.md contains:
- Hot opportunities (top 5)
- Daily brief with market context
- Recommended actions (immediate/this week)
- Sources checked

## Setup for Production

### Twitter/X API
1. Apply for Twitter API access
2. Set TWITTER_API_KEY env var
3. Replace `detectLeads()` with real API calls

### Reddit API
1. Create Reddit app: https://www.reddit.com/prefs/apps
2. Set REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET
3. Replace mock data with PRAW library

### Indie Hackers API
1. Check IH API docs
2. Set IH_API_KEY if available
3. Replace mock data with real endpoint calls

## Integration with Revenue Engine

Opportunity Sniper feeds leads to Revenue Engine:

```
Opportunity Sniper → Lead identified
                        ↓
              Revenue Engine → Outreach draft
                        ↓
              Notion CRM → Task created
                        ↓
              Follow-up tracking → Auto-reminder
```

## Success Metrics

| Metric | Target |
|--------|--------|
| High-quality leads/week | 10+ |
| Response rate | 20%+ |
| Meetings booked | 5+/month |
| Deals closed | 2+/month |

## Automation Ideas

- Run at 7am daily (before daily brief)
- Auto-import to Notion CRM
- Auto-generate outreach drafts
- Slack notification for hot leads

---

*Part of the Personal Ops Agent ecosystem*
