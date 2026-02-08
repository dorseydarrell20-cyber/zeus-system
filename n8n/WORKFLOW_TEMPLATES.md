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

## 4. CONTENT PIPELINE WORKFLOW ✅

**Purpose**: Content ideas → research → drafting → scheduling

**Trigger**: 2x weekly Tue/Thu/Sat (cron: `0 10 * * 2,4,6`)

**File**: `n8n/workflows/content-pipeline.json`

**Nodes**:
1. **Schedule Trigger** - 10 AM Tue/Thu/Sat
2. **Read Ideas** - brain/04_research/content-ideas.md
3. **Read Projects** - projects/active.md
4. **AI Select Topic** - Choose best topic, format, hook
5. **Create Draft** - Generate draft file
6. **Telegram Notify** - Send content brief

---

## 5. WEEKLY REVIEW WORKFLOW ✅

**Purpose**: Automated Sunday review and planning

**Trigger**: Sunday 8 PM (cron: `0 20 * * 0`)

**File**: `n8n/workflows/weekly-review.json`

**Nodes**:
1. **Schedule Trigger** - Sunday 8 PM
2. **List Memory** - Read memory/ directory
3. **Read Progress** - Read PROGRESS.md
4. **AI Generate Review** - Shipped, stalled, priorities, constraints
5. **Save Review** - Weekly review file
6. **Telegram Notify** - Send summary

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

## 6. LOOP CLOSURE WORKFLOW ✅

**Purpose**: Clear open loops, organize tasks, prepare next day

**Trigger**: Nightly 10 PM (cron: `0 22 * * *`)

**File**: `n8n/workflows/loop-closure.json`

**Nodes**:
1. **Schedule Trigger** - 10 PM nightly
2. **AI Analyze Loops** - Analyze open loops from memory
3. **AI Generate Report** - Classify (close/start/archive) + priority
4. **Save Report** - LOOPS_YYYY_MM_DD.md
5. **Telegram Notify** - Send loop summary

---

## 7. OPPORTUNITY SNOOPER WORKFLOW ✅

**Purpose**: Monitor keywords, score leads, alert on opportunities

**Trigger**: Every 6 hours (cron: `0 */6 * * *`)

**File**: `n8n/workflows/opportunity-snooper.json`

**Nodes**:
1. **Schedule Trigger** - Every 6 hours
2. **AI Search Opportunities** - Search tracked keywords
3. **AI Score** - Rate opportunities (0-100, HOT≥75)
4. **AI Generate Report** - Categorize HOT/WARM/COLD
5. **Save Report** - OPPORTUNITIES_YYYY_MM_DD.md
6. **Telegram HOT Alert** - Immediate notification for HOT leads

---

## 8. HEALTH CHECK WORKFLOW ✅

**Purpose**: Verify all systems operational, report anomalies

**Trigger**: Every 4 hours (cron: `0 */4 * * *`)

**File**: `n8n/workflows/health-check.json`

**Nodes**:
1. **Schedule Trigger** - Every 4 hours
2. **System Health** - Node.js uptime & memory
3. **Git Status** - Check repo changes
4. **Activity Check** - Count recent file changes
5. **AI Generate Summary** - System status + recommendations
6. **Telegram Notify** - Send health report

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
