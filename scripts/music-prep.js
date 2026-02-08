#!/usr/bin/env node
/**
 * MUSIC PREP - Prepare for Productive Music Sessions
 * 
 * What it does:
 * 1. Creates session structure templates
 * 2. Researches new techniques/sounds
 * 3. Generates session briefs
 * 4. Tracks weekly music goals
 * 
 * Usage: node scripts/music-prep.js --session 1 --duration 60
 */

import { writeFileSync } from 'fs';
import { join } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const OUTPUT_FILE = join(WORKSPACE, 'MUSIC_SESSION.md');
const SESSION_NUM = process.argv.includes('--session') ? parseInt(process.argv[process.argv.indexOf('--session') + 1]) : 1;
const DURATION = parseInt(process.argv.includes('--duration') ? process.argv[process.argv.indexOf('--duration') + 1] : '60');

// ============== SESSION STRUCTURE ==============

const sessionTemplates = {
  writing: {
    name: 'Writing Session',
    duration: DURATION,
    structure: [
      { time: '0-10 min', activity: 'Warm-up - play anything, no judgment' },
      { time: '10-20 min', activity: "Review previous sessions, identify what's working" },
      { time: '20-40 min', activity: 'Core creation - new ideas, melodies, chords' },
      { time: '40-50 min', activity: 'Develop top 1-2 ideas' },
      { time: '50-60 min', activity: 'Record and document, plan next session' }
    ],
    goals: ['Start with melody first', 'Don\'t get trapped in loops', 'Finish something today']
  },
  finishing: {
    name: 'Finishing Session',
    duration: DURATION,
    structure: [
      { time: '0-10 min', activity: 'Listen to current state of project' },
      { time: '10-30 min', activity: 'Fix arrangement issues, add missing parts' },
      { time: '30-45 min', activity: 'Mixing balance and effects' },
      { time: '45-55 min', activity: 'Mastering check - loudness, dynamics' },
      { time: '55-60 min', activity: 'Export and file properly' }
    ],
    goals: ['One finish per session', 'Don\'t start new projects', 'Release or archive']
  },
  practice: {
    name: 'Practice Session',
    duration: DURATION,
    structure: [
      { time: '0-15 min', activity: 'Technique exercises (scales, chords, timing)' },
      { time: '15-30 min', activity: 'Song study - learn something new' },
      { time: '30-45 min', activity: 'Improvisation - explore without rules' },
      { time: '45-60 min', activity: 'Record best moments, note takeaways' }
    ],
    goals: ['Always warm up', 'Learn one new thing', 'Record something useful']
  }
};

// ============== SOUND RESEARCH ==============

const soundPalette = {
  synth: [
    'Warm pad with long release',
    'Pluck with reverb',
    'Acid bass line',
    'Evolving texture'
  ],
  drum: [
    'Lo-fi hip hop beat',
    'Glitch percussion',
    'Acoustic with processing',
    '808 style'
  ],
  vocal: [
    'Processed background',
    'Chopped and screwed',
    'Harmonies stack',
    'Wordless melody'
  ],
  texture: [
    'Field recordings',
    'Granular synthesis',
    'Convolution reverb',
    'Bit crushing'
  ]
};

// ============== SESSION BRIEF ==============

function generateSessionBrief(sessionNum, duration) {
  // Rotate through session types
  const sessionType = ['writing', 'finishing', 'practice'][sessionNum % 3];
  const template = sessionTemplates[sessionType];
  
  const sessionDate = new Date();
  sessionDate.setDate(sessionDate.getDate() + (sessionNum - 1) * 7); // Weekly
  
  const report = `# 🎵 MUSIC SESSION #${sessionNum} - ${template.name}

**Scheduled:** ${sessionDate.toLocaleDateString()}
**Duration:** ${duration} minutes
**Type:** ${sessionType.charAt(0).toUpperCase() + sessionType.slice(1)}

---

## 🎯 THIS SESSION'S FOCUS

### Primary Goal
**Complete one ${sessionType === 'writing' ? 'new idea from start to demo' : sessionType === 'finishing' ? 'track to release-ready state' : 'practice routine with recordings'}**

### Session Structure (${duration} min)

| Time | Activity |
|------|----------|
${template.structure.map(s => `| ${s.time} | ${s.activity} |`).join('\n')}

### Key Reminders
${template.goals.map(g => `- [ ] ${g}`).join('\n')}

---

## 🎨 SOUND PALETTE SUGGESTIONS

### Synth Ideas
${soundPalette.synth.map(s => `- ${s}`).join('\n')}

### Drum Patterns
${soundPalette.drum.map(s => `- ${s}`).join('\n')}

### Vocal/Lead
${soundPalette.vocal.map(s => `- ${s}`).join('\n')}

### Textures
${soundPalette.texture.map(s => `- ${s}`).join('\n')}

---

## 📊 WEEKLY TRACKER

| Session | Date | Type | Completed | Notes |
|---------|------|------|-----------|-------|
| #1 | - | Writing | ⬜ | - |
| #2 | - | Finishing | ⬜ | - |
| #3 | - | Practice | ⬜ | - |
| #4 | - | Writing | ⬜ | - |
| #5 | - | Finishing | ⬜ | - |
| #6 | - | Practice | ⬜ | - |
| #7 | - | Writing | ⬜ | - |
| #8 | - | Finishing | ⬜ | - |

**Goal:** 1 session/week (non-negotiable)

---

## 💡 QUICK START CHECKLIST

Before you start:
- [ ] Close all browser tabs (except DAW)
- [ ] Phone on Do Not Disturb
- [ ] Water nearby
- [ ] DAW open and ready
- [ ] No meetings scheduled

During session:
- [ ] Start immediately (no "warm up" internet)
- [ ] Use timer for each block
- [ ] Record everything
- [ ] No editing during creation

After session:
- [ ] File/export properly
- [ ] Note what worked
- [ ] Plan next session

---

## 🎵 INSPIRATION BOOSTER

### Listen Before You Start
- Find 1 song in ${sessionType === 'writing' ? 'your current genre' : 'a different genre for fresh ideas'}
- Note 1 technique to try
- Apply it to your session

### Today's Technique to Try
${sessionType === 'writing' ? 'Start with bass line first, build around it' : 
  sessionType === 'finishing' ? 'Use reference track for mix balance' : 
  'Practice in a different key than usual'}

---

## 📁 FILING SYSTEM

\`\`\`
sessions/YYYY-MM/ession-${sessionNum}-${sessionType}/
  ├── project/
  │   └── Session-${sessionNum}-${sessionType}.prproj
  ├── exports/
  │   ├── Demo-v1.wav
  │   └── Demo-v2.wav
  ├── notes/
  │   └── session-notes.md
  └── references/
      └── inspiration-track.mp3
\`\`\`

---

## 🧠 PERSONAL OPS INSIGHT

**Why this matters:**
You set a goal of weekly sessions. This is your non-negotiable creative outlet.

**Session #${sessionNum} of the quarter:**
${sessionType === 'writing' ? 'Focus on OUTPUT, not perfection. One demo is better than four loops.' : 
  sessionType === 'finishing' ? 'Done is better than perfect. Release or archive, don\'t leave it in limbo.' :
  'Repetition builds mastery. The fundamentals matter more than you think.'}

**If you skip this session:**
- You lose momentum
- The skill rusts
- The goal becomes "someday"

**If you do it (even 30 min):**
- Momentum builds
- Progress compounds
- The goal becomes reality

---

*Generated by Music Prep*
*Run: \`node scripts/music-prep.js --session ${sessionNum + 1}\` for next session*
`;

  return report;
}

function main() {
  console.log('\n🎵 MUSIC PREP\n');
  console.log(`📅 Session #${SESSION_NUM}`);
  console.log(`⏱️ Duration: ${DURATION} minutes`);
  console.log('🎨 Preparing session brief...\n');
  
  const report = generateSessionBrief(SESSION_NUM, DURATION);
  writeFileSync(OUTPUT_FILE, report);
  
  console.log('✅ MUSIC SESSION BRIEF GENERATED\n');
  console.log(`📖 Read brief: cat ${OUTPUT_FILE}\n`);
  
  console.log('📊 KEY OUTPUTS:');
  console.log('   - Session structure with timing');
  console.log('   - Sound palette suggestions');
  console.log('   - Weekly tracker template');
  console.log('   - Quick start checklist');
  console.log('   - Inspiration boosters\n');
  
  console.log('🎯 READY TO SHIP?');
  console.log('---');
  console.log('MUSIC PREP COMPLETE');
}

main();
