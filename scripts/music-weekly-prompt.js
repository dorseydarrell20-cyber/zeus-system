/**
 * Music Weekly Prompt Generator
 * Generates next session prompt based on session history
 * 
 * Usage: node scripts/music-weekly-prompt.js
 * Output: Console prompt + updates music-tracker.json
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const SESSION_FILE = path.join(__dirname, '..', 'MUSIC_SESSION.md');
const TRACKER_FILE = path.join(__dirname, '..', 'music-tracker.json');

const SESSION_TYPES = ['Writing', 'Building', 'Finishing'];

// Session type rotation pattern
const ROTATION_PATTERN = ['Writing', 'Building', 'Finishing'];

function parseSessionHistory(content) {
  const sessions = [];
  const lines = content.split('\n');
  
  // Find the tracker table
  let inTracker = false;
  for (const line of lines) {
    if (line.includes('| Session |')) {
      inTracker = true;
      continue;
    }
    
    if (inTracker && line.startsWith('|')) {
      const cols = line.split('|').map(c => c.trim());
      if (cols.length >= 5 && cols[1].match(/^\d+$/)) {
        sessions.push({
          number: parseInt(cols[1]),
          date: cols[2],
          type: cols[3],
          completed: cols[4].includes('✅'),
          notes: cols[5] || ''
        });
      }
    }
    
    if (line.trim() === '' && inTracker) break;
  }
  
  return sessions;
}

function getLastSession(sessions) {
  const completed = sessions.filter(s => s.completed);
  return completed.sort((a, b) => b.number - a.number)[0] || null;
}

function getNextSessionType(lastSession) {
  if (!lastSession) {
    return { number: 1, type: 'Writing', reason: 'Starting fresh - begin with creation' };
  }
  
  const lastIndex = ROTATION_PATTERN.indexOf(lastSession.type);
  const nextIndex = (lastIndex + 1) % ROTATION_PATTERN.length;
  const nextNumber = lastSession.number + 1;
  
  const reasons = {
    'Writing': 'Time to create something new',
    'Building': 'Expand on previous work',
    'Finishing': 'Complete and release'
  };
  
  return {
    number: nextNumber,
    type: ROTATION_PATTERN[nextIndex],
    reason: reasons[ROTATION_PATTERN[nextIndex]]
  };
}

function generateSessionPrompt(sessionInfo) {
  const prompts = {
    'Writing': `
# 🎵 MUSIC SESSION #${sessionInfo.number} - Writing Session

**Generated:** ${new Date().toISOString().split('T')[0]}
**Type:** Writing 🎯 Session

---

## Goal
**Create something new from scratch**

### Focus Areas
- [ ] Start with melody or beat
- [ ] Capture raw idea (5-10 min)
- [ ] Develop arrangement
- [ ] Don't stop to edit - keep flowing

### Time Allocation
| Block | Duration | Focus |
|-------|----------|-------|
| Warm-up | 5 min | Play freely, find vibe |
| Creation | 30 min | New idea, no editing |
| Development | 20 min | Expand what works |
| Capture | 5 min | Save/export properly |

### Reminders
- ✨ Done is better than perfect
- 🎯 One new idea per session
- 📁 Save to sessions/YYYY-MM/session-${sessionInfo.number}-writing/
- 🚫 Don't start mixing - that's for Building session
`,
    
    'Building': `
# 🎵 MUSIC SESSION #${sessionInfo.number} - Building Session

**Generated:** ${new Date().toISOString().split('T')[0]}
**Type:** Building

---

## 🎯 Session Goal
**Develop existing material into fuller composition**

### Focus Areas
- [ ] Review previous sessions
- [ ] Add layers (synths, percussion, bass)
- [ ] Build arrangement structure
- [ ] Start basic mixing decisions

### Time Allocation
| Block | Duration | Focus |
|-------|----------|-------|
| Review | 10 min | Listen to current state |
| Layers | 25 min | Add new elements |
| Structure | 20 min | Arrangement work |
| Polish | 5 min | Save versions |

### Reminders
- 🔧 Building = adding elements, not perfecting
- 🎛️ Basic mixing - save detailed work for Finishing
- 📁 Export rough mix for reference
`,
    
    'Finishing': `
# 🎵 MUSIC SESSION #${sessionInfo.number} - Finishing Session

**Generated:** ${new Date().toISOString().split('T')[0]}
**Type:** Finishing

---

## 🎯 Session Goal
**Complete one track to release-ready state**

### Focus Areas
- [ ] Mix balance and effects
- [ ] Mastering check (loudness, dynamics)
- [ ] Export final version
- [ ] Release or archive (don't leave in limbo)

### Time Allocation
| Block | Duration | Focus |
|-------|----------|-------|
| Mix | 30 min | Balance, panning, EQ |
| Master | 15 min | Loudness, limiting |
| Export | 10 min | Multiple formats |
| File | 5 min | Proper naming/storage |

### Reminders
- 🎯 One finish per session - no exceptions
- 📁 Export: WAV (master), MP3 (share), FLAC (archive)
- ✅ Release-ready = passed reference track check
- 🚫 No starting new projects
`
  };
  
  return prompts[sessionInfo.type] || prompts['Writing'];
}

function updateTracker(sessions, nextSession) {
  // Find or create tracker data
  let tracker = { sessionsCompleted: [], nextSession: null };
  
  if (fs.existsSync(TRACKER_FILE)) {
    try {
      tracker = JSON.parse(fs.readFileSync(TRACKER_FILE, 'utf8'));
    } catch (e) {
      console.log('⚠️ Could not parse tracker, creating new');
    }
  }
  
  tracker.nextSession = {
    number: nextSession.number,
    type: nextSession.type,
    reason: nextSession.reason,
    generatedAt: new Date().toISOString()
  };
  
  fs.writeFileSync(TRACKER_FILE, JSON.stringify(tracker, null, 2));
}

function main() {
  console.log('🎵 Running Music Weekly Prompt Generator...\n');
  
  // Read session history
  if (!fs.existsSync(SESSION_FILE)) {
    console.log('❌ MUSIC_SESSION.md not found. Run music-prep.js first.');
    process.exit(1);
  }
  
  const content = fs.readFileSync(SESSION_FILE, 'utf8');
  const history = parseSessionHistory(content);
  
  console.log(`📊 Found ${history.length} sessions in history`);
  
  const lastSession = getLastSession(history);
  if (lastSession) {
    console.log(`✅ Last completed: Session #${lastSession.number} (${lastSession.type})`);
  } else {
    console.log('ℹ️ No completed sessions found - starting fresh');
  }
  
  // Generate next session
  const nextSession = getNextSessionType(lastSession);
  
  console.log(`\n🎯 Next Session #${nextSession.number}: ${nextSession.type}`);
  console.log(`   Reason: ${nextSession.reason}`);
  
  // Generate and display prompt
  const prompt = generateSessionPrompt(nextSession);
  console.log(prompt);
  
  // Update tracker
  updateTracker(history, nextSession);
  console.log('\n📝 Tracker updated: music-tracker.json');
  
  // Optionally append to MUSIC_SESSION.md for immediate use
  fs.appendFileSync(SESSION_FILE, `\n---\n${prompt}`);
  console.log('📄 Prompt appended to MUSIC_SESSION.md');
  
  console.log('\n✅ Music prompt generated successfully');
  console.log('Next action: Complete Session #' + nextSession.number);
}

main();
