#!/usr/bin/env node
/**
 * DAILY BRIEF + TASK TRIAGE AUTOMATION
 * 
 * This is your Personal Ops Agent's core function.
 * 
 * What it does:
 * 1. Reads your raw brain dump from the designated file
 * 2. Extracts goals, decisions, and next actions
 * 3. Creates structured tasks with priorities and timeboxes
 * 4. Generates daily brief: top 3 outcomes + 2 deep work blocks
 * 5. Updates Ship Log with completed work
 * 
 * Usage: node scripts/daily-brief.js [--brain-dump <file>] [--output <file>]
 */

import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'fs';
import { join, parse } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const BRAIN_DUMP_FILE = process.argv.includes('--brain-dump') 
  ? process.argv[process.argv.indexOf('--brain-dump') + 1]
  : join(WORKSPACE, 'BRAIN_DUMP.md');
const OUTPUT_FILE = process.argv.includes('--output')
  ? process.argv[process.argv.indexOf('--output') + 1]
  : join(WORKSPACE, 'DAILY_BRIEF.md');
const SHIP_LOG_FILE = join(WORKSPACE, 'PROGRESS.md');
const NOTION_TASK_TEMPLATE = join(WORKSPACE, 'templates', 'notion-task.md');

// Priority weights for task extraction
const PRIORITY_PATTERNS = {
  urgent: ['asap', 'urgent', 'now', 'today', 'critical', 'deadline'],
  high: ['priority', 'important', 'soon', 'this week'],
  medium: ['should', 'need to', 'eventually'],
  low: ['nice to have', 'someday', 'later']
};

// Timebox options
const TIMEBOXES = {
  quick: { min: 5, max: 30, label: '⚡ Quick Win' },
  standard: { min: 30, max: 90, label: '📦 Standard Block' },
  deep: { min: 90, max: 180, label: '🧠 Deep Work' },
  marathon: { min: 180, max: 360, label: '🚀 Marathon Session' }
};

function parseBrainDump(content) {
  // Stop at DAILY BRIEF section if it got appended
  const briefMarker = content.indexOf('# 📋 DAILY BRIEF');
  if (briefMarker > 0) {
    content = content.substring(0, briefMarker);
  }
  
  const lines = content.split('\n').filter(l => l.trim());
  
  const extracted = {
    goals: [],
    decisions: [],
    nextActions: [],
    ideas: [],
    contexts: []
  };
  
  let currentSection = null;
  
  for (const line of lines) {
    const lower = line.toLowerCase().trim();
    
    // Skip the title line
    if (lower.startsWith('# brain dump')) continue;
    
    // Detect sections by markdown headers or keywords
    if (lower.startsWith('## goals') || lower.startsWith('## goal')) {
      currentSection = 'goals';
      continue;
    } else if (lower.startsWith('## decisions') || lower.startsWith('## decision')) {
      currentSection = 'decisions';
      continue;
    } else if (lower.startsWith('## next actions') || lower.startsWith('## todo') || lower.startsWith('## tasks')) {
      currentSection = 'nextActions';
      continue;
    } else if (lower.startsWith('## ideas') || lower.startsWith('## someday')) {
      currentSection = 'ideas';
      continue;
    } else if (lower.startsWith('## revenue') || lower.startsWith('## blockers')) {
      currentSection = 'ideas'; // Treat as backlog
      continue;
    }
    
    // Extract based on context
    const cleaned = line.replace(/^[-*#]\s*/, '').trim();
    
    if (cleaned.length < 5) continue; // Skip noise
    
    // Extract based on current section
    switch (currentSection) {
      case 'goals':
        extracted.goals.push(cleaned);
        break;
      case 'decisions':
        extracted.decisions.push(cleaned);
        break;
      case 'nextActions':
        extracted.nextActions.push(cleaned);
        break;
      case 'ideas':
        extracted.ideas.push(cleaned);
        break;
      default:
        // Fallback: extract action items by verb pattern
        const verbMatch = cleaned.match(/^(write|build|create|ship|fix|research|schedule|call|send|review|plan|learn|setup|automate|optimize|test|deploy|set up|update|schedule|call|check|finish|complete)/i);
        if (verbMatch) {
          extracted.nextActions.push(cleaned);
        }
        break;
    }
  }
  
  return extracted;
}

function prioritizeTask(task) {
  const lower = task.toLowerCase();
  let priority = 'medium';
  
  for (const [level, patterns] of Object.entries(PRIORITY_PATTERNS)) {
    if (patterns.some(p => lower.includes(p))) {
      priority = level;
      break;
    }
  }
  
  return priority;
}

function estimateTimebox(task) {
  const lower = task.toLowerCase();
  const wordCount = task.split(' ').length;
  
  if (lower.includes('quick') || lower.includes('fix') || lower.includes('review') || wordCount < 8) {
    return 'quick';
  } else if (lower.includes('build') || lower.includes('create') || lower.includes('automate') || wordCount > 25) {
    return 'marathon';
  } else if (wordCount < 15) {
    return 'standard';
  }
  return 'deep';
}

function formatNotionTask(task, priority, timebox, index) {
  const timeboxConfig = TIMEBOXES[timebox];
  const emoji = priority === 'urgent' ? '🔴' : priority === 'high' ? '🟠' : priority === 'medium' ? '🟡' : '⚪';
  
  return `---
id: task-${Date.now()}-${index}
title: "${task.substring(0, 100)}${task.length > 100 ? '...' : ''}"
priority: ${priority}
status: not_started
timebox: ${timeboxConfig.label}
created: ${new Date().toISOString()}
due: 
estimate: ${timeboxConfig.min}-${timeboxConfig.max} min
dod: 
---

## ${emoji} ${task}

**Priority:** ${priority.toUpperCase()} | **Timebox:** ${timeboxConfig.label}

### Definition of Done
- [ ] 

### Notes
`;
}

function generateDailyBrief(data) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  
  // Sort nextActions by priority
  const sortedActions = data.nextActions
    .map((task, i) => {
      const timebox = estimateTimebox(task);
      return {
        task,
        priority: prioritizeTask(task),
        timebox,
        timeboxConfig: TIMEBOXES[timebox] || TIMEBOXES.standard
      };
    })
    .sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  
  // Top 3 outcomes (highest priority)
  const top3 = sortedActions.slice(0, 3);
  
  // Deep work blocks (tasks that need focus)
  const deepWork = sortedActions
    .filter(t => t.timebox === 'deep' || t.timebox === 'marathon')
    .slice(0, 2);
  
  // Format Notion tasks for top actions
  const notionTasks = sortedActions.slice(0, 5).map((t, i) => 
    formatNotionTask(t.task, t.priority, t.timebox, i)
  ).join('\n');
  
  const brief = `# 📋 DAILY BRIEF - ${dateStr}

## 🌅 Morning Overview

Good morning, Boss. Here's your day.

---

## 🎯 TOP 3 OUTCOMES

${top3.map((t, i) => `${i + 1}. **${t.task}**
   - Priority: ${t.priority.toUpperCase()}
   - Timebox: ${t.timeboxConfig.label} (${t.timeboxConfig.min}-${t.timeboxConfig.max} min)
`).join('\n')}

---

## 🧠 DEEP WORK BLOCKS

${deepWork.length > 0 ? deepWork.map((t, i) => `
### Block ${i + 1}: ${t.timeboxConfig.label}
**Focus:** ${t.task}
**Duration:** ${t.timeboxConfig.min}-${t.timeboxConfig.max} minutes
`).join('\n') : 'No deep work blocks identified today.'}

---

## 📦 ALL PRIORITIZED TASKS

${sortedActions.map((t, i) => `
${i + 1}. ${t.priority === 'urgent' ? '🔴' : t.priority === 'high' ? '🟠' : t.priority === 'medium' ? '🟡' : '⚪'} ${t.task}
   - ${t.timeboxConfig.label}
`).join('\n')}

---

## 🚫 WHAT TO IGNORE

${data.ideas.length > 0 ? 
  data.ideas.map(i => `- ${i}`).join('\n') : 
  '- No low-priority ideas to defer'}

---

## 📌 DECISIONS MADE

${data.decisions.length > 0 ? 
  data.decisions.map(d => `- ${d}`).join('\n') : 
  '- No explicit decisions logged'}

---

## 🎯 GOALS IN FOCUS

${data.goals.length > 0 ? 
  data.goals.map(g => `- ${g}`).join('\n') : 
  '- Review your goals in BRAIN_DUMP.md'}

---

## 💪 Energy Forecast

Based on your tasks:
- **Morning:** Hit top 3 outcomes while fresh
- **Afternoon:** Deep work blocks
- **Evening:** Quick wins and cleanup

---

## ⚡ Quick Commands

\`\`\`bash
# Update progress on a task
node scripts/update-progress.js "<task number>" --status done

# Add to brain dump
echo "new task" >> BRAIN_DUMP.md

# Generate tonight's brief
node scripts/daily-brief.js
\`\`\`

---

*Auto-generated by your Personal Ops Agent*
*Run: \`node scripts/daily-brief.js\` each morning*
`;

  return { brief, notionTasks, sortedActions, top3, deepWork };
}

function updateShipLog(actions) {
  if (!existsSync(SHIP_LOG_FILE)) return;
  
  const today = new Date().toISOString().split('T')[0];
  const content = readFileSync(SHIP_LOG_FILE, 'utf-8');
  
  // Find today's section and update
  if (!content.includes(today)) {
    appendFileSync(SHIP_LOG_FILE, `\n### ${today}\n- Daily Brief generated\n- ${actions.length} tasks extracted\n`);
  }
}

function main() {
  console.log('🤖 Personal Ops Agent: Generating Daily Brief...\n');
  
  if (!existsSync(BRAIN_DUMP_FILE)) {
    console.log(`❌ No brain dump found at: ${BRAIN_DUMP_FILE}`);
    console.log('Create BRAIN_DUMP.md with your thoughts, or specify:');
    console.log('  node scripts/daily-brief.js --brain-dump <file>');
    process.exit(1);
  }
  
  const brainDump = readFileSync(BRAIN_DUMP_FILE, 'utf-8');
  const extracted = parseBrainDump(brainDump);
  
  if (extracted.nextActions.length === 0 && extracted.goals.length === 0) {
    console.log('⚠️ No actionable items found in brain dump.');
    console.log('Try adding: "I need to...", "Do this:", "Goal:" sections.');
    process.exit(1);
  }
  
  const { brief, notionTasks, sortedActions, top3, deepWork } = generateDailyBrief(extracted);
  
  writeFileSync(OUTPUT_FILE, brief);
  console.log(`✅ Daily brief written to: ${OUTPUT_FILE}`);
  
  // Also output Notion-ready tasks
  const notionFile = OUTPUT_FILE.replace('DAILY_BRIEF.md', 'NOTION_TASKS.md');
  writeFileSync(notionFile, `---\n# Notion Tasks - ${new Date().toLocaleDateString()}\n\n${notionTasks}`);
  console.log(`✅ Notion tasks written to: ${notionFile}`);
  
  // Update progress tracker
  updateShipLog(sortedActions);
  
  console.log('\n📊 SUMMARY:');
  console.log(`   - Tasks extracted: ${sortedActions.length}`);
  console.log(`   - Top priorities: ${top3.length}`);
  console.log(`   - Deep work blocks: ${deepWork.length}`);
  console.log(`\n📖 Read your brief: cat ${OUTPUT_FILE}`);
  console.log('🚀 Go ship!\n');
}

main();
