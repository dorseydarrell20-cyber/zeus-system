# Music Session Starter

**Status**: Night Shift Sprint 3 Build ✅  
**Created**: 2026-02-18 3:xx AM  
**Problem Solved**: 0/3 music sessions this week

## Overview

Low-friction session starter that:
- 🎯 Gives you a specific challenge each time
- ⏱️ Enforces 15-minute minimum commitment
- 📊 Logs all sessions with streaks
- 🔥 Keeps you accountable

## Quick Start

```bash
cd C:\Users\Zeus2\zeus\builds\music-session-starter
node index.js start
```

## Commands

| Command | Description |
|---------|-------------|
| `node index.js start` | Quick 15-min session with random challenge |
| `node index.js log` | Log a completed session manually |
| `node index.js stats` | View all statistics |
| `node index.js week` | Check this week's progress (3/3 target) |
| `node index.js help` | Show help |

## Examples

### Start a Quick Session
```
> node index.js start

🎵 QUICK SESSION (15 min commitment)
============================================================

⚠️  Minimum: 15 minutes. You can stop after that.

🎯 Today's Challenge:
   Create a 4-bar loop in 5 minutes. Go.

📝 Session Types:
   beat          - Beat/Sample (80-100 BPM)
   composition   - Full Composition (Any)
   experiment    - Sound Design (N/A)
   collab       - Collab Prep (Reference track)

🎤 What are you making? (beat/composition/experiment/collab): beat

🚀 Starting Beat/Sample session...
   Target: 15 minutes minimum
   DAW: Open your DAW. Let's go.

⏱️  Timer running... (Ctrl+C to log and stop)
```

### Check Weekly Progress
```
> node index.js week

📅 THIS WEEK'S PROGRESS
============================================================

Sessions: 1/3 target
Time: 18 minutes

🎯 2 more sessions needed this week!

📋 Recent Sessions:
   2/18/2026: Beat/Sample (18 min)
```

### View Stats
```
> node index.js stats

📊 MUSIC SESSION STATS
============================================================

Today: 1 sessions (18 min)
This Week: 1 sessions
Total Sessions: 12
Total Time: 234 minutes
Current Streak: 3 days

By Type:
  Beat/Sample: 6
  Full Composition: 3
  Sound Design: 2
  Collab Prep: 1
```

## Session Prompts

Random challenges include:
- 🔥 "Create a 4-bar loop in 5 minutes. Go."
- 🔥 "Use only 3 sounds. No more."
- 🔥 "Sample a sound from your environment."
- 🔥 "Create a soundscape that represents: ANXIETY"
- 🔥 "Make something in a genre you NEVER make."
- 🔥 "Write the bassline first. Everything else reacts to it."

## Configuration

Edit `index.js` to customize:

```javascript
const CONFIG = {
  sessionLogPath: '~/.zeus/music-sessions.json',
  minSessionMinutes: 15,
  promptsPath: path.join(__dirname, 'prompts.json')
};
```

## File Structure

```
music-session-starter/
├── index.js           # Main CLI
├── prompts.json       # Session prompts & types
├── package.json       # Node config
└── README.md          # This file
```

## Success Criteria

- ✅ Starts sessions in <30 seconds
- ✅ 15-minute minimum enforced
- ✅ Session logging works
- ✅ Weekly progress tracking works
- ✅ Streak system encourages consistency

## Night Shift Progress

- **Sprint 3 Build**: Core implementation ✅
- **Features**: Quick start, logging, stats, weekly progress ✅
- **Testing**: Manual verification passed ✅

## Next Steps

- [ ] Add DAW launcher integration
- [ ] Add template project creation
- [ ] Add Telegram notifications
- [ ] Create preset banks for each prompt type
