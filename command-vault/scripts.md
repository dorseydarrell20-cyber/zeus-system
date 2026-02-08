# ⚡ Automation Script Commands

*Commands for your daily and weekly automated routines.*

---

## Command List

| Command | What It Does | When to Use |
|---------|--------------|-------------|
| `node scripts/scheduled-runner.js` | Auto-runs all scripts on schedule | Once, leave running |
| `node scripts/daily-brief.js` | Generates morning brief | Every morning |
| `node scripts/evening-wrapup.js` | Generates evening wrap-up | Every night |
| `node scripts/weekly-review.js` | Generates weekly review | Sunday evenings |
| `node scripts/autopilot.js` | Runs all automations at once | Daily (10 PM) |
| `node scripts/revenue-autopilot.js` | Researches revenue opportunities | Mon/Wed/Fri (8 AM) |
| `node scripts/opportunity-sniper.js` | Finds new opportunities | Daily (6 AM) |
| `node scripts/loop-closer.js` | Closes open loops | Daily (8 PM) |
| `node scripts/music-prep.js` | Prepares music session | Tuesday (6 PM) |

---

## node scripts/scheduled-runner.js 🤖 (Most Important)

### What This Is
This is your "master automation" command. Instead of running each script manually, this one program runs all of them automatically at their scheduled times.

Think of it as hiring an assistant who wakes up every morning and does all your routine tasks for you.

### Why This Is Needed
Without this, you have to manually run each script every day. With this, everything happens automatically while you sleep or focus on other work.

### Exactly How to Run It

**Step 1:** Open PowerShell (Windows key → type "PowerShell" → press Enter)

**Step 2:** Type this command exactly and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\scheduled-runner.js
```

**Step 3:** You'll see messages like:
```
Scheduled Task Runner Started
[6:00:00 AM] opportunity-sniper.js
[7:00:00 AM] daily-brief.js
[8:00:00 AM] revenue-autopilot.js
```

**Step 4:** Leave this window open! You can minimize it, but don't close it.

### What You Should See If It Worked
- A message saying the runner started
- A list of all scheduled jobs
- New files appearing in your clawd folder at their scheduled times:
  - `DAILY_BRIEF.md` (mornings)
  - `EVENING_WRAPUP.md` (nights)
  - `WEEKLY_REVIEW.md` (Sundays)

### When to Use It
- Run this once, preferably when you start your computer
- Keep it running 24/7 for best results
- Only restart if you reboot your computer

---

## node scripts/daily-brief.js 🌅

### What This Is
This command generates your morning briefing. It looks at your tasks, goals, and priorities, then creates a structured document telling you exactly what to focus on that day.

### Why This Is Needed
Starting your day without a plan leads to wasted time and decision fatigue. This gives you clarity on your top 3 outcomes and what to ignore.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\daily-brief.js
```

**Step 3:** Wait about 2-3 seconds.

### What You Should See If It Worked
- A new file called `DAILY_BRIEF.md` appears in `C:\Users\Zeus2\clawd\`
- The file contains:
  - Top 3 outcomes for the day
  - Deep work blocks
  - Prioritized task list
  - What to ignore
  - Goals in focus

### When to Use It
- Every morning (ideally 7 AM)
- After you wake up and before deep work
- Even on days off for structure

---

## node scripts/evening-wrapup.js 🌙

### What This Is
This command generates your evening wrap-up. It reviews what you accomplished, what didn't get done, and prepares you for tomorrow.

### Why This Is Needed
Without closing each day properly, tasks and thoughts pile up. This gives you closure and a clear starting point for tomorrow.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\evening-wrapup.js
```

**Step 3:** Wait about 2-3 seconds.

### What You Should See If It Worked
- A new file called `EVENING_WRAPUP.md` appears in `C:\Users\Zeus2\clawd\`
- The file contains:
  - Wins from today
  - Unfinished items
  - What's moved to tomorrow
  - Tomorrow's first action
  - Quick stats

### When to Use It
- Every night before bed (ideally 9 PM)
- Before you stop working
- Even on days you didn't accomplish much

---

## node scripts/weekly-review.js 📅

### What This Is
This command generates your weekly review document. It looks at the past week, summarizes what shipped, what stalled, and sets priorities for the next week.

### Why This Is Needed
Without weekly reflection, you lose sight of bigger patterns. This keeps you aligned with your monthly and quarterly goals.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\weekly-review.js
```

**Step 3:** Wait about 2-3 seconds.

### What You Should See If It Worked
- A new file called `WEEKLY_REVIEW.md` appears in `C:\Users\Zeus2\clawd\`
- The file contains:
  - What shipped this week
  - What stalled and why
  - Top 3 priorities for next week
  - One constraint to reduce drift

### When to Use It
- Sunday evenings (ideally 6 PM)
- Once per week, not daily
- Before planning the next week

---

## node scripts/autopilot.js 🎯

### What This Is
This command runs all your automation scripts at once. It's like running the daily brief AND evening wrap-up together.

### Why This Is Needed
If you don't have the scheduled runner running, this gives you a manual way to run everything at once.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\autopilot.js
```

**Step 3:** Wait about 10-20 seconds (runs multiple scripts).

### What You Should See If It Worked
- Progress messages for each script
- Multiple output files created:
  - `DAILY_BRIEF.md`
  - `EVENING_WRAPUP.md`
  - Other relevant reports

### When to Use It
- If scheduled runner isn't running
- As a catch-up when you missed a few days
- Manual override when needed

---

## node scripts/revenue-autopilot.js 💰

### What This Is
This command researches revenue opportunities. It looks for potential clients, leads, and business opportunities based on your offer.

### Why This Is Needed
Revenue is your #1 priority. This automates the research so you always have fresh leads to follow up with.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\revenue-autopilot.js
```

**Step 3:** Wait about 10-15 seconds.

### What You Should See If It Worked
- A new file (often `REVENUE_AUTOPILOT.md` or similar) appears
- Contains leads, opportunities, or research findings

### When to Use It
- Monday, Wednesday, Friday mornings (8 AM)
- Before outreach sessions
- When you need fresh leads

---

## node scripts/opportunity-sniper.js 🎯

### What This Is
This command scans for opportunities across communities, news, and platforms. It finds potential projects, collaborations, or ideas you might be interested in.

### Why This Is Needed
Opportunities are everywhere but hard to find. This does the searching for you and surfaces the best matches.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\opportunity-sniper.js
```

**Step 3:** Wait about 5-10 seconds.

### What You Should See If It Worked
- A new file (often `OPPORTUNITY_SNIPER.md`) appears
- Contains a list of opportunities with descriptions

### When to Use It
- Daily (scheduled for 6 AM)
- When you have time to explore new ideas
- Before starting new projects

---

## node scripts/loop-closer.js 🔄

### What This Is
This command identifies and helps close "open loops" — those unfinished tasks, pending decisions, and scattered thoughts that create mental clutter.

### Why This Is Needed
Open loops cause stress and cognitive load. Closing them gives you mental clarity and peace of mind.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\loop-closer.js
```

**Step 3:** Wait about 5-10 seconds.

### What You Should See If It Worked
- A new file (often `LOOP_CLOSER.md`) appears
- Contains identified loops and suggested actions

### When to Use It
- Daily (scheduled for 8 PM)
- When you feel overwhelmed
- Before starting a focused work session

---

## node scripts/music-prep.js 🎵

### What This Is
This command prepares you for a music session. It looks at your music goals, recent work, and creates a session plan.

### Why This Is Needed
Music practice often gets pushed aside. This ensures you have a clear plan for each session.

### Exactly How to Run It

**Step 1:** Open PowerShell

**Step 2:** Type this command and press Enter:
```
node C:\Users\Zeus2\clawd\scripts\music-prep.js
```

**Step 3:** Wait about 3-5 seconds.

### What You Should See If It Worked
- A new file (often `MUSIC_PREP.md`) appears
- Contains session plan, goals, and next steps

### When to Use It
- Tuesday evenings (6 PM)
- Before any music session
- When you want to get back to music

---

## 📍 File Locations

| Item | Location |
|------|----------|
| Scripts folder | `C:\Users\Zeus2\clawd\scripts` |
| Output files | `C:\Users\Zeus2\clawd\` (various .md files) |
| Scheduled runner | `C:\Users\Zeus2\clawd\scripts\scheduled-runner.js` |

---

## 🆘 Troubleshooting

**"cannot find module"**
- Make sure you're typing the full path starting with `C:\Users\Zeus2\...`
- Or navigate to the clawd folder first with `cd C:\Users\Zeus2\clawd`

**No output file created**
- Wait a few more seconds (some scripts take time)
- Check for the file in `C:\Users\Zeus2\clawd\` not in scripts folder

**Command runs but nothing happens**
- Check if the script is still running (wait longer)
- Try running with full path: `node C:\Users\Zeus2\clawd\scripts\daily-brief.js`

---

*Last updated: January 29, 2026*
