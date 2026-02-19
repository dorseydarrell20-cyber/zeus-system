# Mission Control - Zeus Dashboard

**URLs:**
- Local: http://localhost:8080
- Network: http://YOUR_IP:8080 (check console for actual IP)

**Login:**
- Username: `admin`
- Password: `zeus2026`

## 🚀 Quick Start

```powershell
# Start server
node C:\Users\Zeus2\zeus\server.js

# Access from any device on same network
# Check console output for network URL
```

## 🎨 Design Locked In

This dashboard is now configured with:
- **Rihanna B*tch Better Have My Money GIF background**
- **GitHub-inspired UI** (dark mode, glassmorphism)
- **Glass effect** on header, sidebar, and content panels
- **Connected to Zeus briefs** via API

## 📁 Files That Control This Design

| File | Purpose |
|------|---------|
| `mission-control/index.html` | Main dashboard UI |
| `mission-control/config.js` | Background & visual settings |
| `zeus/server.js` | HTTP server + API |

## 🔒 Locking In The Design

**To prevent accidental changes:**

1. **This README exists** - don't delete it
2. **Config is centralized** - all visual settings in `config.js`
3. **Server is auto-starting** - startup shortcut created

## 🎛️ Customizing

### Change the Background GIF
Edit `mission-control/config.js`:
```javascript
backgroundGif: 'YOUR_GIF_URL_HERE',
backgroundOpacity: 0.4,  // 0.1 = very faint, 1.0 = full visible
glassBlur: 15,           // 0 = no blur, 20 = heavy blur
overlayIntensity: 0.75   // 0 = transparent, 1 = solid dark
```

### Find New GIFs
- https://giphy.com
- https://tenor.com

**Important:** Use direct GIF URLs (ends in `.gif`)

## 🚀 Server Commands

```powershell
# Start manually
node C:\Users\Zeus2\zeus\server.js

# Check if running
http://localhost:8080

# Stop all servers
taskkill /F /IM node.exe
```

## 📋 What's Connected

| Feature | Source |
|---------|--------|
| Briefs | `~/zeus/briefs/` |
| Cron Jobs | OpenClaw cron system |
| Tasks | **Notion Tasks Database** (API) |

## 🔗 Notion Integration

**New API Endpoint:** `/api/notion/tasks`

Returns task data from your Notion Tasks database:
- Overdue tasks
- Today's tasks
- In Progress tasks
- Upcoming tasks

---

## 🤖 Agent Activity Dashboard

**New URL:** http://localhost:8080/agents.html

**What it shows:**
- Real-time status of all agents (Zeus, Planner, Builder, Operator, Night Shift)
- Current tasks per agent
- Activity history
- Build counts, sprint streaks, context windows

---

## 🧠 Second Brain (Global Search)

**URL:** http://localhost:8080/second-brain.html (or http://YOUR_IP:8080/second-brain.html)

**Login:** Same as Mission Control (admin / zeus2026)

**What it is:**
- Unified search across ALL your content
- 328 files indexed
- 211,568 words searchable
- 1,285 tags

**Data Sources:**
- `memory/*.md` - Daily logs
- `briefs/*.md` - Daily briefs
- `logs/*.md` - System logs
- `docs/*.md` - Documentation
- `architecture/*.md` - Architecture docs
- `agents/*.md` - Agent configs
- `builds/*.md` - Build logs

**Features:**
- Command+K quick search
- Filter by type (memory, brief, log, doc, agent, build)
- Tag-based filtering
- Search preview

**API Endpoints:**
| Endpoint | Purpose |
|----------|---------|
| `/api/brain/search?q=<query>` | Search content |
| `/api/brain/tags` | List all tags |
| `/api/brain/stats` | Index statistics |
| `/api/brain/recent` | Recent files |
| `/api/brain/reindex` | Trigger re-index |

**Commands:**
```bash
# Re-index all content
node zeus/scripts/second-brain/brain.js index

# Search from CLI
node zeus/scripts/second-brain/brain.js search "<query>"

# List all tags
node zeus/scripts/second-brain/brain.js tags

# Show stats
node zeus/scripts/second-brain/brain.js stats
```

**Example Response:**
```json
{
  "success": true,
  "stats": {
    "total": 26,
    "overdue": 13,
    "today": 0,
    "inProgress": 2,
    "upcoming": 2
  },
  "tasks": {
    "overdue": [...],
    "today": [...],
    "inProgress": [...],
    "upcoming": [...]
  }
}
```

**Configuration:** `~/zeus/scripts/notion/.env`
- `NOTION_API_KEY` - Personal Ops Agent token
- `NOTION_DATABASE_ID` - Tasks database ID

---

## ⚠️ Don't Change

- `index.html` - UI structure
- `config.js` - Visual settings
- `server.js` - API routes

If you need changes, edit these files only.
