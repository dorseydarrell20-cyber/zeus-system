# Mission Control Dashboard

Unified operations dashboard for Darrell's personal OS — tasks, leads, budget, and music tracking.

## 🚀 Quick Start

```bash
cd mission-control
node server.js
```

Open http://localhost:3000 in your browser.

## 📊 Features

### Dashboard
- Overview stats: Tasks, Hot Leads, Budget Left, Next Job
- Quick Actions for common operations
- Today's tasks from DAILY_BRIEF

### Tasks
- Kanban board: Backlog → To Do → In Progress → Done
- Add tasks via modal
- Priority levels and timeboxing

### Leads (Revenue Pipeline)
- Hot/Warm/Cold lead scoring
- Contact information
- Source tracking

### 💰 Budget & CFO
- **View**: Income, Expenses, Net Cash Flow, Budget Remaining
- **Metrics**: Budget %, Daily Burn, Runway Days, Transaction Count
- **Add Transactions**: Click "Add Transaction" or use Quick Action
- **Recent Transactions**: Last 10 transactions shown

### Music Studio
- Weekly session tracker (8 sessions goal)
- Session type and progress

### Automation (Cron Jobs)
- View scheduled jobs
- Next run times

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/tasks` | GET | List all tasks |
| `/api/tasks` | POST | Create task |
| `/api/tasks/:id` | PUT | Update task |
| `/api/tasks/:id` | DELETE | Delete task |
| `/api/cfo` | GET | Budget metrics |
| `/api/cfo/transaction` | POST | Add transaction |
| `/api/briefs` | GET | List daily briefs |
| `/api/cron-jobs` | GET | List cron jobs |

## 💰 Transaction API

```bash
# Add expense
curl -X POST http://localhost:3000/api/cfo/transaction \
  -H "Content-Type: application/json" \
  -d '{"description":"Coffee","amount":5.50,"type":"expense","category":"Food & Dining"}'

# Add income
curl -X POST http://localhost:3000/api/cfo/transaction \
  -H "Content-Type: application/json" \
  -d '{"description":"Freelance payment","amount":1500,"type":"income","category":"Freelance"}'
```

## 🎨 UI Quick Actions

From the dashboard, click icons to:
- **+** (next to Budget in sidebar) → Add transaction
- **Quick Actions** → Add Transaction button

## 📁 Data Files

| File | Location | Purpose |
|------|----------|---------|
| Tasks DB | `mission-control/data/tasks.db` | SQLite task storage |
| CFO Data | `personal-cfo-data.json` | Budget & transactions |
| Briefs | `zeus/briefs/` | Daily briefs |

## 🔧 Configuration

Edit `server.js` to change:
- `PORT` (default: 3000)
- Default budget amounts
- File paths

## 🆕 What's New (Sprint 4)

### Transaction Management
- ✅ Add transactions via UI modal
- ✅ Quick Action button on dashboard
- ✅ Recent transactions list in Budget view
- ✅ Type: Income/Expense selector
- ✅ Category dropdown
- ✅ Real-time refresh after adding

### Categories
- Housing, Food & Dining, Transportation
- Entertainment, Utilities, Shopping
- Healthcare, Income, Freelance

---

Built with Mission Control — Daily Brief → Execute → Ship
