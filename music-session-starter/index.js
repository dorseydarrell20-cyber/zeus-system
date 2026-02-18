/**
 * Music Session Starter - GET DARRELL WRITING
 * 
 * Problem: 0 music sessions this week despite being a rail
 * Solution: Low-friction session starter with prompts and logging
 * 
 * Usage: node index.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Configuration
const CONFIG = {
  sessionLogPath: '~/.zeus/music-sessions.json',
  minSessionMinutes: 15,
  promptsPath: path.join(__dirname, 'prompts.json')
};

// Prompts for different session types
const SESSION_TYPES = {
  beat: {
    name: 'Beat/Sample',
    tempo: '80-100 BPM',
    description: 'Create a simple loop or sample',
    examples: ['Drum pattern', 'Melodic loop', 'Bass line', 'Textural pad']
  },
  composition: {
    name: 'Full Composition',
    tempo: 'Any',
    description: 'Write a complete song structure',
    examples: ['Verse-Chorus', 'Ambient piece', 'ADSR envelope exercise', 'Chord progression']
  },
  experiment: {
    name: 'Sound Design',
    tempo: 'N/A',
    description: 'Explore new sounds or techniques',
    examples: ['Synth patch', 'Effect chain', 'Granular experiment', 'Resampling']
  },
  collab: {
    name: 'Collab Prep',
    tempo: 'Reference track',
    description: 'Prepare for collaboration',
    examples: ['Reference track analysis', 'Stem organization', 'Mix template', 'BPM match']
  }
};

// Session prompts
const SESSION_PROMPTS = [
  { type: 'challenge', text: 'Create a 4-bar loop in 5 minutes. Go.' },
  { type: 'constraint', text: 'Use only 3 sounds. No more.' },
  { type: 'theme', text: 'Sample a sound from your environment (fan, rain, traffic).' },
  { type: 'technique', text: 'Record a live performance, then slice and rearrange it.' },
  { type: 'mood', text: 'Create a soundscape that represents: ANXIETY.' },
  { type: 'bpm', text: 'Pick a random BPM (60-180), lock to it for 10 minutes.' },
  { type: 'genre', text: 'Make something in a genre you NEVER make. Dubstep? Polka? Go.' },
  { type: 'scale', text: 'Pick a random scale from your synth, write a melody in it.' },
  { type: 'layer', text: 'Write the bassline first. Everything else reacts to it.' },
  { type: 'rhythm', text: 'Use a 5/4 or 7/8 time signature. Make it groove.' }
];

// Color codes for terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  underscore: '\x1b[4m',
  blink: '\x1b[5m',
  reverse: '\x1b[7m',
  hidden: '\x1b[8m',
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m'
};

/**
 * Load session history
 */
function loadHistory() {
  const expandedPath = expandPath(CONFIG.sessionLogPath);
  
  if (fs.existsSync(expandedPath)) {
    try {
      return JSON.parse(fs.readFileSync(expandedPath, 'utf8'));
    } catch (e) {
      return { sessions: [], streak: 0, totalMinutes: 0 };
    }
  }
  
  return { sessions: [], streak: 0, totalMinutes: 0 };
}

/**
 * Save session history
 */
function saveHistory(history) {
  const expandedPath = expandPath(CONFIG.sessionLogPath);
  const dir = path.dirname(expandedPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(expandedPath, JSON.stringify(history, null, 2));
}

/**
 * Expand ~ to home directory
 */
function expandPath(p) {
  if (p.startsWith('~')) {
    return path.join(process.env.HOME || process.env.USERPROFILE, p.slice(1));
  }
  return p;
}

/**
 * Print colored text
 */
function color(text, colorCode) {
  return `${colorCode}${text}${colors.reset}`;
}

/**
 * Show session statistics
 */
function showStats() {
  const history = loadHistory();
  const sessions = history.sessions || [];
  
  // Calculate stats
  const today = new Date().toDateString();
  const todaySessions = sessions.filter(s => new Date(s.date).toDateString() === today);
  const thisWeek = getWeekRange();
  const weekSessions = sessions.filter(s => {
    const d = new Date(s.date);
    return d >= thisWeek.start && d <= thisWeek.end;
  });
  
  console.log('\n' + '='.repeat(60));
  console.log(color('📊 MUSIC SESSION STATS', colors.cyan));
  console.log('='.repeat(60));
  console.log(`\n${color('Today:', colors.yellow)} ${todaySessions.length} sessions (${todaySessions.reduce((a,b)=>a+b.duration,0)} min)`);
  console.log(`${color('This Week:', colors.yellow)} ${weekSessions.length} sessions`);
  console.log(`${color('Total Sessions:', colors.yellow)} ${sessions.length}`);
  console.log(`${color('Total Time:', colors.yellow)} ${history.totalMinutes} minutes`);
  console.log(`${color('Current Streak:', colors.yellow)} ${history.streak} days`);
  console.log('');
  
  // Session type breakdown
  const typeBreakdown = {};
  sessions.forEach(s => {
    typeBreakdown[s.type] = (typeBreakdown[s.type] || 0) + 1;
  });
  
  console.log(color('By Type:', colors.yellow));
  Object.entries(typeBreakdown).forEach(([type, count]) => {
    const info = SESSION_TYPES[type] || { name: type };
    console.log(`  ${info.name}: ${count}`);
  });
  
  console.log('\n' + '-'.repeat(60));
  
  return { todaySessions, weekSessions, history };
}

/**
 * Get week range (Monday to Sunday)
 */
function getWeekRange() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  
  return { start: monday, end: sunday };
}

/**
 * Log a completed session
 */
function logSession(type, duration, notes = '') {
  const history = loadHistory();
  const today = new Date().toDateString();
  
  // Check for streak
  const lastSession = history.sessions[history.sessions.length - 1];
  if (lastSession) {
    const lastDate = new Date(lastSession.date).toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (lastDate === today) {
      // Same day, don't update streak
    } else if (lastDate === yesterday.toDateString()) {
      history.streak++;
    } else {
      history.streak = 1; // Reset streak
    }
  } else {
    history.streak = 1;
  }
  
  // Add session
  const session = {
    id: Date.now(),
    date: new Date().toISOString(),
    type,
    duration,
    notes
  };
  
  history.sessions.push(session);
  history.totalMinutes += duration;
  
  saveHistory(history);
  
  console.log(color('\n✅ Session logged!', colors.green));
  console.log(`   Type: ${SESSION_TYPES[type]?.name || type}`);
  console.log(`   Duration: ${duration} minutes`);
  console.log(`   Streak: ${history.streak} days`);
}

/**
 * Start a quick session (15 min commitment)
 */
function startQuickSession() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  // Pick a random prompt
  const prompt = SESSION_PROMPTS[Math.floor(Math.random() * SESSION_PROMPTS.length)];
  
  console.log('\n' + '='.repeat(60));
  console.log(color('🎵 QUICK SESSION (15 min commitment)', colors.magenta));
  console.log('='.repeat(60));
  console.log(color('\n⚠️  Minimum: 15 minutes. You can stop after that.', colors.yellow));
  
  console.log(color('\n🎯 Today\'s Challenge:', colors.cyan));
  
  if (prompt.type === 'challenge') {
    console.log(color(`   ${prompt.text}`, colors.bright + colors.white));
  } else if (prompt.type === 'constraint') {
    console.log(color(`   ${prompt.text}`, colors.bright + colors.white));
  } else {
    console.log(color(`   ${prompt.text}`, colors.bright + colors.white));
  }
  
  console.log(color('\n📝 Session Types:', colors.cyan));
  Object.entries(SESSION_TYPES).forEach(([key, info]) => {
    console.log(`   ${key.padEnd(12)} - ${info.name} (${info.tempo})`);
  });
  
  rl.question(color('\n🎤 What are you making? (beat/composition/experiment/collab): ', colors.yellow), (answer) => {
    const type = answer.toLowerCase().trim() || 'beat';
    const validTypes = Object.keys(SESSION_TYPES);
    
    if (!validTypes.includes(type)) {
      console.log(color(`\n⚠️  Unknown type "${type}". Defaulting to beat.`, colors.yellow));
      type = 'beat';
    }
    
    console.log(color(`\n🚀 Starting ${SESSION_TYPES[type].name} session...`, colors.green));
    console.log(color(`   Target: ${CONFIG.minSessionMinutes} minutes minimum`, colors.yellow));
    console.log(color(`   DAW: Open your DAW. Let\'s go.\n`, colors.cyan));
    
    rl.close();
    
    // Start timer
    console.log(color('⏱️  Timer running... (Ctrl+C to log and stop)', colors.dim));
    
    // Set up graceful shutdown
    let sessionStart = Date.now();
    
    process.on('SIGINT', () => {
      const elapsed = Math.floor((Date.now() - sessionStart) / 60000);
      console.log(color('\n\n⏹️  Session interrupted!', colors.red));
      
      if (elapsed < CONFIG.minSessionMinutes) {
        console.log(color(`   You did ${elapsed} minutes. Try to hit 15 for the log.`, colors.yellow));
      } else {
        logSession(type, elapsed);
      }
      
      process.exit(0);
    });
  });
}

/**
 * Log a completed session manually
 */
function logCompletedSession() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  console.log('\n' + '='.repeat(60));
  console.log(color('📝 Log Completed Session', colors.cyan));
  console.log('='.repeat(60));
  
  console.log(color('\n📝 Session Types:', colors.cyan));
  Object.entries(SESSION_TYPES).forEach(([key, info]) => {
    console.log(`   ${key.padEnd(12)} - ${info.name}`);
  });
  
  rl.question(color('\n🎤 Type (beat/composition/experiment/collab): ', colors.yellow), (type) => {
    type = type.toLowerCase().trim() || 'beat';
    
    rl.question(color('⏱️  Duration in minutes: ', colors.yellow), (duration) => {
      duration = parseInt(duration) || 15;
      
      rl.question(color('📋 Notes (optional): ', colors.yellow), (notes) => {
        logSession(type, duration, notes);
        rl.close();
      });
    });
  });
}

/**
 * Show this week's progress
 */
function showWeeklyProgress() {
  const history = loadHistory();
  const week = getWeekRange();
  const sessions = history.sessions || [];
  
  const weekSessions = sessions.filter(s => {
    const d = new Date(s.date);
    return d >= week.start && d <= week.end;
  });
  
  const weekMinutes = weekSessions.reduce((a, b) => a + b.duration, 0);
  
  console.log('\n' + '='.repeat(60));
  console.log(color('📅 THIS WEEK\'S PROGRESS', colors.cyan));
  console.log('='.repeat(60));
  console.log(color(`\nSessions: ${weekSessions.length}/3 target`, colors.yellow));
  console.log(color(`Time: ${weekMinutes} minutes`, colors.yellow));
  
  const remaining = 3 - weekSessions.length;
  if (remaining > 0) {
    console.log(color(`\n🎯 ${remaining} more sessions needed this week!`, colors.green));
  } else {
    console.log(color('\n✅ WEEKLY TARGET MET!', colors.green + colors.bright));
  }
  
  console.log('\n' + '-'.repeat(60));
  
  if (weekSessions.length > 0) {
    console.log(color('\n📋 Recent Sessions:', colors.cyan));
    weekSessions.slice(-5).reverse().forEach(s => {
      const date = new Date(s.date).toLocaleDateString();
      const info = SESSION_TYPES[s.type] || { name: s.type };
      console.log(`   ${date}: ${info.name} (${s.duration} min)`);
    });
  }
  
  console.log('\n');
}

/**
 * Show help
 */
function showHelp() {
  console.log(`
${color('🎵 MUSIC SESSION STARTER', colors.cyan + colors.bright)}

${color('USAGE:', colors.yellow)}
  node index.js <command>

${color('COMMANDS:', colors.yellow)}
  start, s      Start a quick 15-min session
  log, l        Log a completed session
  stats, st     Show all statistics
  week, w       Show this week's progress
  help, h       Show this help

${color('EXAMPLES:', colors.yellow)}
  node index.js start    # Quick 15-min session
  node index.js log      # Log completed work
  node index.js week     # Check weekly progress
  node index.js stats    # View all-time stats

${color('TARGET:', colors.yellow)}
  Minimum: 1 session per week (RAIL)
  Per session: 15 minutes minimum
`);
}

// Main
function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'start';
  
  switch (command) {
    case 'start':
    case 's':
      startQuickSession();
      break;
      
    case 'log':
    case 'l':
      logCompletedSession();
      break;
      
    case 'stats':
    case 'st':
      showStats();
      break;
      
    case 'week':
    case 'w':
      showWeeklyProgress();
      break;
      
    case 'help':
    case 'h':
    default:
      showHelp();
  }
}

main();
