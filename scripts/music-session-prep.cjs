/**
 * Music Session Prep - Weekly Prompt Generator
 * 
 * Generates session prompts for the week based on rotation
 * Tracks weekly progress
 * 
 * Usage: node scripts/music-session-prep.cjs
 */

const fs = require('fs');
const path = require('path');

const TRACKER_PATH = './music-tracker.json';
const SESSION_TEMPLATE = `./MUSIC_SESSION.md`;

// Weekly rotation of session types
const SESSION_TYPES = [
  { type: 'Flow Drill', focus: 'Triplet flow', creation: 'Write 8 bars with triplets' },
  { type: 'Flow Drill', focus: 'Off-beat emphasis', creation: 'Write 8 bars with off-beat cadence' },
  { type: 'Flow Drill', focus: 'Internal rhymes', creation: 'Write 8 bars dense with internal rhymes' },
  { type: 'Writing', focus: 'Character verse', creation: 'Anime character origin story verse' },
  { type: 'Writing', focus: 'Manifestation bars', creation: 'Write about what you\'re manifesting' },
  { type: 'Writing', focus: 'Conscious rap', creation: 'Write about your journey/roots' }
];

// Get current week number
function getWeekNumber(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

// Generate session prompt for the week
function generateWeeklyPrompt() {
  const now = new Date();
  const weekNum = getWeekNumber(now);
  const sessionIndex = weekNum % SESSION_TYPES.length;
  const sessionType = SESSION_TYPES[sessionIndex];

  // Determine day of week (0 = Sunday)
  const dayOfWeek = now.getDay();
  const isWeekStart = dayOfWeek === 0 || dayOfWeek === 1; // Sun or Mon

  return {
    week: weekNum,
    date: now.toISOString(),
    sessionType: sessionType.type,
    focus: sessionType.focus,
    creation: sessionType.creation,
    suggestedDay: isWeekStart ? 'Tuesday' : 'This week',
    prompt: generatePrompt(sessionType)
  };
}

function generatePrompt(session) {
  if (session.type === 'Flow Drill') {
    return `
## 🎤 Flow Drill: ${session.focus}

**Warm-up (5 min):** Hum scales, lip trills

**Drill (15 min):**
1. Pick a beat (reference: "Lotus" by Anyma or "Grave" by Yeat)
2. Practice ${session.focus} for 5 min
3. Freestyle with technique for 5 min
4. Record your best take

**Goal:** Master ${session.focus}
`;
  } else {
    return `
## ✍️ Writing Session: ${session.focus}

**Concept:** ${session.creation}

**Structure:**
- Lines 1-2: Set the scene
- Lines 3-4: Build the narrative
- Lines 5-6: Add depth/payoff
- Lines 7-8: The punchline/hook

**Reference:** "The Blacker The Berry" — Kendrick Lamar
`;
  }
}

// Update music tracker
function updateTracker(prompt) {
  let tracker = { sessions: [], streak: 0, total_sessions: 0, total_minutes: 0 };
  
  if (fs.existsSync(TRACKER_PATH)) {
    try {
      tracker = JSON.parse(fs.readFileSync(TRACKER_PATH, 'utf8'));
    } catch (e) {
      console.log('⚠️  Could not parse tracker, starting fresh');
    }
  }

  // Calculate this week's sessions
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);

  const thisWeekSessions = tracker.sessions.filter(s => 
    new Date(s.date) >= weekStart
  ).length;

  return {
    ...tracker,
    nextSession: {
      number: thisWeekSessions + 1,
      type: prompt.sessionType,
      focus: prompt.focus,
      creation: prompt.creation,
      generatedAt: now.toISOString()
    },
    weeklyTarget: 3,
    weeklyProgress: thisWeekSessions
  };
}

// Main
function main() {
  console.log('🎵 Music Session Prep');
  console.log('');
  
  const prompt = generateWeeklyPrompt();
  console.log(`📅 Week ${prompt.week} - ${prompt.sessionType}`);
  console.log(`   Focus: ${prompt.focus}`);
  console.log('');
  
  // Update tracker
  const tracker = updateTracker(prompt);
  
  console.log(`📊 Weekly Progress: ${tracker.weeklyProgress}/${tracker.weeklyTarget} sessions`);
  console.log('');
  
  // Save updated tracker
  fs.writeFileSync(TRACKER_PATH, JSON.stringify(tracker, null, 2));
  console.log(`✅ Tracker updated: ${TRACKER_PATH}`);
  
  // Show next session
  console.log('');
  console.log('🎯 Next Session:');
  console.log(`   Type: ${tracker.nextSession.type}`);
  console.log(`   Focus: ${tracker.nextSession.focus}`);
  
  return prompt;
}

module.exports = { generateWeeklyPrompt, updateTracker, SESSION_TYPES };

if (require.main === module) {
  main();
}
