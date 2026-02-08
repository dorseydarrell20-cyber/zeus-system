# N8N WORKFLOW TEMPLATES

*Ready-to-import workflow templates for common automation patterns.*

## 📁 Template Location
Save these as `.json` files in your n8n workflows folder or import via URL.

---

## 1. DAILY BRIEF WORKFLOW

**Purpose**: Generate morning brief, sync with Notion, prepare music session

**Trigger**: 8:00 AM daily (cron: `0 8 * * *`)

**Nodes**:
1. **Schedule Trigger** - 8 AM daily
2. **Read Files** - BRAIN_DUMP.md, yesterday's NOTION_TASKS.md
3. **AI Processing** - Generate DAILY_BRIEF.md with top 3 outcomes
4. **Notion API** - Create/update tasks database
5. **Music Prep** - Generate session prompts if needed
6. **Notification** - Send brief to Telegram/Signal

**Import**:
```bash
# Manual import via n8n UI or API
# File: n8n/workflows/daily-brief.json
```

---

## 2. REVENUE ENGINE WORKFLOW

**Purpose**: Lead research → enrichment → outreach → follow-up → CRM

**Trigger**: Every 4 hours (cron: `0 */4 * * *`)

**Nodes**:
1. **Schedule Trigger** - Every 4 hours
2. **Webhooks** - Receive leads from Opportunity Sniper
3. **Enrichment** - Clearbit/Hunter API for email/company data
4. **Scoring** - Apply HOT/WARM/COLD scoring
5. **CRM Update** - Create/update in Notion CRM
6. **Outreach** - Draft personalized email (using templates)
7. **Follow-up Queue** - Schedule follow-ups for stalled leads
8. **Slack Notification** - Alert for HOT leads

**Environment Variables**:
```
NOTION_API_KEY=...
CLEARBIT_API_KEY=...
HUNTER_API_KEY=...
SLACK_WEBHOOK=...
```

---

## 3. MUSIC SESSION WORKFLOW

**Purpose**: Weekly music session preparation and tracking

**Trigger**: Sunday 6 PM (cron: `0 18 * * 0`)

**Nodes**:
1. **Schedule Trigger** - Sunday evening
2. **Read History** - Previous session outputs, music-tracker.json
3. **AI Processing** - Generate session structure, sound palette
4. **Session Tracker** - Log session date, goals, outcomes
5. **File Setup** - Create project folder, template files
6. **Reminder** - Notify session time tomorrow

**Output**:
```
music-sessions/
├── 2026-02-08/
│   ├── session-plan.md
│   ├── sound-palette.md
│   └── session-log.md
```

---

## 4. CONTENT PIPELINE WORKFLOW

**Purpose**: Content ideas → research → drafting → scheduling

**Trigger**: Manual or 2x weekly (cron: `0 10 * * 2,5`)

**Nodes**:
1. **Trigger** - Manual or scheduled
2. **Idea Pool** - Read from Notion "Content Ideas" database
3. **Research** - Generate research brief (trends, competitors, hooks)
4. **Drafting** - AI-assisted content creation
5. **SEO Check** - Keyword optimization, headline scoring
6. **Scheduling** - Queue for Buffer/Hootsuite/ nativo
7. **Analytics** - Track performance after publish

---

## 5. WEEKLY REVIEW WORKFLOW

**Purpose**: Automated Sunday review and planning

**Trigger**: Sunday 8 PM (cron: `0 20 * * 0`)

**Nodes**:
1. **Schedule Trigger** - Sunday evening
2. **Git Activity** - Fetch PRs, commits from past week
3. **Task Audit** - Pull completed tasks from Notion
4. **Revenue Report** - Calculate outreach sent, responses, deals
5. **Music Stats** - Sessions completed, tracks started
6. **AI Summary** - Generate weekly review markdown
7. **Next Week Plan** - Extract priorities from tasks
8. **Archive** - Move completed items to history
9. **Dashboard Update** - Refresh WEEKLY_REVIEW.md

---

## 6. LOOP CLOSURE WORKFLOW

**Purpose**: Clear open loops, organize tasks, prepare next day

**Trigger**: Nightly 11:30 PM (cron: `30 23 * * *`)

**Nodes**:
1. **Schedule Trigger** - 11:30 PM
2. **Scan Sources** - BRAIN_DUMP.md, DAILY_BRIEF.md incomplete, emails
3. **Loop Classification** - Goals / Actions / Ideas / Blockers
4. **Task Generation** - Create Notion tasks for pending items
5. **Prioritization** - Apply urgency/importance scoring
6. **Tomorrow Prep** - Extract first action for tomorrow
7. **Archive** - Close today's loop log
8. **Night Flag** - Set system to "sleeping" mode

---

## 7. OPPORTUNITY SNOOPER WORKFLOW

**Purpose**: Monitor keywords, score leads, alert on opportunities

**Trigger**: Hourly (cron: `0 * * * *`)

**Nodes**:
1. **Schedule Trigger** - Every hour
2. **Search APIs** - Twitter/X, Reddit, Indie Hackers, HN
3. **Keyword Matching** - Check against 16-keyword list
4. **Scoring** - Apply intent scoring (0-100)
5. **Deduplication** - Filter already-known leads
6. **Categorization** - HOT/WARM/COLD tags
7. **CRM Update** - Add/update lead in Notion
8. **Alert** - Telegram notification for HOT leads
9. **Digest** - Hourly digest summary at :05

---

## 8. AUTOPILOT HEALTH CHECK

**Purpose**: Verify all systems operational, report anomalies

**Trigger**: Every 6 hours (cron: `0 */6 * * *`)

**Nodes**:
1. **Schedule Trigger** - Every 6 hours
2. **Script Health** - Verify scripts/scheduled tasks exist
3. **Cron Check** - Verify cron jobs active
4. **API Keys** - Test critical API connections
5. **File Integrity** - Check required files exist
6. **Report** - Generate health report
7. **Alert** - Notify if any system degraded

---

## 📦 BATCH IMPORT

Import all templates at once:

```bash
# n8n CLI import command (requires n8n instance running)
npx n8n import:workflow --input ./n8n/workflows/
```

Or manually import each `.json` file via n8n UI:
1. Settings → Import from file
2. Select workflow JSON
3. Configure credentials
4. Activate

---

## 🔧 CONFIGURATION

### Required Credentials
- Notion API Key
- Telegram Bot Token
- OpenAI API Key (for AI nodes)
- Twitter/X API (for snooper)
- GitHub Token (for activity)

### Environment Variables (.env)
```
NOTION_API_KEY=secret_...
TELEGRAM_BOT_TOKEN=...
OPENAI_API_KEY=sk-...
TWITTER_BEARER_TOKEN=...
GITHUB_TOKEN=ghp_...
```

---

## 📊 MONITORING

**Dashboard**: `file:///C:/Users/Zeus2/zeus/dashboard.html`

**Execution Logs**: n8n Execution History tab

**Error Alerts**: Telegram channel configured in workflows
