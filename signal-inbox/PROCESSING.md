# Signal Inbox Processing Rules

## Overview
Signal Inbox processes video/content links into actionable insights aligned with Darrell's goals.

## Processing Pipeline

### Step 1: URL Validation
- Validate URL format
- Detect platform (YouTube, etc.)
- Check for duplicate URLs

### Step 2: Fetch Content
- Fetch video/page content
- Extract transcript if available
- Log URL access for audit

### Step 3: Analysis (LLM)
- Summarize key points
- Extract actionable insights
- Score relevance to goals (0-10)
- Rate impact (High/Medium/Low)

### Step 4: Action Extraction
- Generate 1-3 "Apply to Darrell" actions
- Ensure actions are specific and actionable
- Align with current priorities

## Intent Categories

| Intent | Goal Alignment | Example |
|--------|---------------|---------|
| Revenue | Money, clients, offers | AI automation gigs, SaaS ideas |
| Music | Creative output | Production techniques, workflows |
| Automation | Systems, efficiency | n8n workflows, tool integration |
| Learning | Knowledge acquisition | AI tutorials, technology explainers |
| General | Uncategorized | Mixed content |

## Output Formats

### Summary + Actions (Default)
- Brief summary (2-3 sentences)
- Relevance score (0-10)
- Impact rating
- 1-3 actionable next steps

### Actions Only
- Direct action items
- No summary

### Full Transcript
- Complete transcript when available
- With key timestamps

## Audit Requirements

### Log Entry Structure
```json
{
  "timestamp": "ISO-8601",
  "url": "original URL",
  "action": "added_to_inbox | processed | archived",
  "id": "item ID",
  "intent": "category",
  "model": "LLM used",
  "cost": 0.05,
  "duration_ms": 2000
}
```

### Cost Tracking
- Log model used (gpt-4o, claude-sonnet, etc.)
- Estimate cost per item
- Daily/weekly/monthly aggregations

## Missing Transcript Handling

If transcript not available:
1. State: "Transcript not available for this content"
2. Propose options:
   - Manual review recommended
   - Try alternative source
   - Add to watchlist for later

## Quality Standards

### Relevance Score Guidelines
- 8-10: Directly applicable to current goals
- 5-7: Useful background or tangential
- 0-4: Low relevance, may skip

### Impact Rating Guidelines
- High: Clear path to implementation, significant value
- Medium: Useful but requires adaptation
- Low: Interesting but not actionable

## Integration Points

### Mission Control Export
Actions can be exported as:
1. Markdown file for review
2. Task entries (future: direct API integration)
3. Tags for categorization

### Archive Searchable By
- Intent category
- Impact rating
- Relevance score range
- Date processed
- Keyword search
