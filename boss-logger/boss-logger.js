#!/usr/bin/env node

/**
 * Boss Logger - Track your wins, tasks, and decisions
 * 
 * Usage:
 *   npm run log -- --type <type> --outcome "<outcome>" --mins <minutes>
 *   
 * Examples:
 *   npm run log -- --type revenue --outcome "closed $5k deal" --mins 45
 *   npm run log -- --type music --outcome "finished mixing track" --mins 120
 *   npm run log -- --type systems --outcome "set up automated backups" --mins 30
 *   npm run log -- --type build --outcome "deployed new feature" --mins 60
 */

const fs = require('fs');
const path = require('path');

// Configuration
const LOG_FILE = path.join(__dirname, '..', 'BOSS_LOG.md');
const TYPES = ['revenue', 'music', 'systems', 'build'];

// Parse command line arguments
const args = process.argv.slice(2);
const parsed = {
  type: null,
  outcome: null,
  mins: null,
  tags: [],
  notes: ''
};

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  switch (arg) {
    case '--type':
    case '-t':
      parsed.type = args[++i];
      break;
    case '--outcome':
    case '-o':
      parsed.outcome = args[++i];
      break;
    case '--mins':
    case '-m':
      parsed.mins = parseInt(args[++i], 10);
      break;
    case '--tags':
    case '-g':
      {
        const nextArg = args[++i];
        parsed.tags = nextArg ? nextArg.split(',').map(t => t.trim()) : [];
      }
      break;
    case '--notes':
    case '-n':
      parsed.notes = args[++i] || '';
      break;
    case '--help':
    case '-h':
      showHelp();
      process.exit(0);
    default:
      if (arg.startsWith('--')) {
        console.warn(`Unknown option: ${arg}`);
      }
  }
}

// Validate required arguments
if (!parsed.type) {
  console.error('Error: --type is required');
  showHelp();
  process.exit(1);
}

if (!parsed.outcome) {
  console.error('Error: --outcome is required');
  showHelp();
  process.exit(1);
}

if (!TYPES.includes(parsed.type)) {
  console.error(`Error: Invalid type "${parsed.type}". Valid types: ${TYPES.join(', ')}`);
  process.exit(1);
}

if (!parsed.mins || isNaN(parsed.mins) || parsed.mins < 0) {
  console.error('Error: --mins is required and must be a positive number');
  process.exit(1);
}

// Create log entry
function createLogEntry(data) {
  const now = new Date();
  const timestamp = now.toISOString();
  const date = now.toLocaleDateString('en-US', { 
    weekday: 'short', 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
  const time = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  // Emoji mapping for types
  const emojis = {
    revenue: '💰',
    music: '🎵',
    systems: '⚙️',
    build: '🔧'
  };
  
  const emoji = emojis[data.type] || '📋';
  const tagsStr = data.tags.length > 0 ? ` [${data.tags.join(', ')}]` : '';
  const notesStr = data.notes ? ` — ${data.notes}` : '';
  
  return `| ${timestamp} | ${emoji} **${data.type.toUpperCase()}** | ${data.outcome}${tagsStr}${notesStr} | ${data.mins} min |`;
}

// Initialize or read existing log file
function getLogHeader() {
  return `# Boss Log

Track your wins, tasks, and decisions for productivity reviews.

## Format
- **Timestamp**: When the entry was created
- **Type**: Category of work (revenue/music/systems/build)
- **Outcome**: What was accomplished
- **Time Spent**: Minutes invested

## Categories
| Icon | Type | Description |
|------|------|-------------|
| 💰 | revenue | Sales, deals, business development |
| 🎵 | music | Music production, composition, mixing |
| ⚙️ | systems | Infrastructure, automation, tooling |
| 🔧 | build | Development, features, prototypes |

## Log Entries

| Timestamp | Type | Outcome | Time Spent |
|-----------|------|---------|------------|`;
}

function readExistingLog() {
  try {
    if (fs.existsSync(LOG_FILE)) {
      return fs.readFileSync(LOG_FILE, 'utf8');
    }
  } catch (err) {
    // File doesn't exist, will create new
  }
  return null;
}

function writeLog(entry) {
  const existing = readExistingLog();
  let content;
  
  if (existing && existing.includes('| Timestamp |')) {
    // Insert new entry after the Log Entries table header and separator
    const lines = existing.split('\n');
    
    // Find the Log Entries section - look for the separator after "Timestamp | Type | Outcome |"
    let separatorIndex = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('| Timestamp | Type | Outcome | Time Spent |')) {
        // Found the header, look for the next separator
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].match(/^\|[\s-]+\|[\s-]+\|[\s-]+\|[\s-]+\|$/)) {
            separatorIndex = j;
            break;
          }
        }
        break;
      }
    }
    
    if (separatorIndex !== -1) {
      lines.splice(separatorIndex + 1, 0, entry);
      content = lines.join('\n');
    } else {
      // Fallback: append to end
      content = existing + '\n' + entry;
    }
  } else {
    // Create new file with header
    content = getLogHeader() + '\n' + entry;
  }
  
  fs.writeFileSync(LOG_FILE, content, 'utf8');
}

// Main execution
const entry = createLogEntry(parsed);
writeLog(entry);

console.log('\n✅ Log entry added to BOSS_LOG.md\n');
console.log(`Entry: ${entry}\n`);

// Show summary
const existingLog = readExistingLog();
const totalByType = {};
if (existingLog) {
  const typeMatches = existingLog.match(/\| .* \| (\w+) \|/g);
  if (typeMatches) {
    typeMatches.forEach(match => {
      const type = match.match(/\| .* \| (\w+) \|/)[1];
      totalByType[type] = (totalByType[type] || 0) + 1;
    });
  }
}

totalByType[parsed.type] = (totalByType[parsed.type] || 0) + 1;

console.log('📊 Session Summary:');
console.log(`  Type: ${parsed.type}`);
console.log(`  Time: ${parsed.mins} minutes`);
console.log(`  Total entries by type:`);
TYPES.forEach(t => {
  console.log(`    ${t}: ${totalByType[t] || 0}`);
});

function showHelp() {
  console.log(`
Boss Logger - Track your wins, tasks, and decisions

Usage:
  npm run log -- --type <type> --outcome "<outcome>" --mins <minutes> [options]

Options:
  --type, -t     Type of task (required): revenue, music, systems, build
  --outcome, -o  Description of what was accomplished (required)
  --mins, -m     Time spent in minutes (required)
  --tags, -g     Comma-separated tags (optional)
  --notes, -n    Additional notes (optional)
  --help, -h     Show this help message

Examples:
  npm run log -- --type revenue --outcome "closed $5k deal" --mins 45
  npm run log -- --type music --outcome "finished mixing track" --mins 120 --tags "mixing,production"
  npm run log -- --type systems --outcome "set up automated backups" --mins 30
  npm run log -- --type build --outcome "deployed new feature" --mins 60 --notes "v2.1.0 release"

Shortcut scripts:
  npm run log:revenue -- --outcome "..." --mins ...
  npm run log:music -- --outcome "..." --mins ...
  npm run log:systems -- --outcome "..." --mins ...
  npm run log:build -- --outcome "..." --mins ...
`);
}
