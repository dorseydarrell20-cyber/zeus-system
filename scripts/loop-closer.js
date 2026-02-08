#!/usr/bin/env node
/**
 * LOOP CLOSER - Close Open Loops Automatically
 * 
 * What it does:
 * 1. Reads BRAIN_DUMP.md for open items
 * 2. Updates NOTION_TASKS.md
 * 3. Closes completed loops in memory
 * 4. Generates tomorrow's first action
 * 5. Archives completed items
 * 
 * Usage: node scripts/loop-closer.js
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const BRAIN_DUMP = join(WORKSPACE, 'BRAIN_DUMP.md');
const NOTION_TASKS = join(WORKSPACE, 'NOTION_TASKS.md');
const MEMORY_FILE = join(WORKSPACE, 'MEMORY.md');
const PROGRESS = join(WORKSPACE, 'PROGRESS.md');
const OUTPUT_FILE = join(WORKSPACE, 'LOOP_CLOSURE_REPORT.md');

// ============== LOOP ANALYSIS ==============

function analyzeLoops() {
  let brainDump = '';
  if (existsSync(BRAIN_DUMP)) {
    brainDump = readFileSync(BRAIN_DUMP, 'utf8');
  }
  
  const loops = {
    goals: extractGoals(brainDump),
    decisions: extractDecisions(brainDump),
    nextActions: extractNextActions(brainDump),
    ideas: extractIdeas(brainDump),
    revenueIdeas: extractRevenueIdeas(brainDump),
    blockers: extractBlockers(brainDump)
  };
  
  return loops;
}

function extractGoals(text) {
  const goalsSection = text.match(/## GOALS([\s\S]*?)(?=##|$)/);
  if (!goalsSection) return [];
  
  const lines = goalsSection[1].split('\n').filter(l => l.trim().startsWith('-'));
  return lines.map(l => ({
    text: l.replace(/^-\s*/, '').trim(),
    complete: false
  }));
}

function extractDecisions(text) {
  const decisionsSection = text.match(/## DECISIONS([\s\S]*?)(?=##|$)/);
  if (!decisionsSection) return [];
  
  const lines = decisionsSection[1].split('\n').filter(l => l.trim().startsWith('-'));
  return lines.map(l => ({
    text: l.replace(/^-\s*/, '').trim(),
    made: true
  }));
}

function extractNextActions(text) {
  const actionsSection = text.match(/## NEXT ACTIONS([\s\S]*?)(?=##|$)/);
  if (!actionsSection) return [];
  
  const lines = actionsSection[1].split('\n').filter(l => l.trim().startsWith('-'));
  return lines.map(l => ({
    text: l.replace(/^-\s*/, '').trim(),
    status: 'pending',
    source: 'BRAIN_DUMP'
  }));
}

function extractIdeas(text) {
  const ideasSection = text.match(/## IDEAS([\s\S]*?)(?=##|$)/);
  if (!ideasSection) return [];
  
  const lines = ideasSection[1].split('\n').filter(l => l.trim().startsWith('-'));
  return lines.map(l => ({
    text: l.replace(/^-\s*/, '').trim(),
    status: 'captured'
  }));
}

function extractRevenueIdeas(text) {
  const ideasSection = text.match(/## REVENUE IDEAS([\s\S]*?)(?=##|$)/);
  if (!ideasSection) return [];
  
  const lines = ideasSection[1].split('\n').filter(l => l.trim().startsWith('-'));
  return lines.map(l => ({
    text: l.replace(/^-\s*/, '').trim(),
    status: 'identified'
  }));
}

function extractBlockers(text) {
  const blockersSection = text.match(/## BLOCKERS([\s\S]*?)(?=##|$)/);
  if (!blockersSection) return [];
  
  const lines = blockersSection[1].split('\n').filter(l => l.trim().startsWith('-'));
  return lines.map(l => ({
    text: l.replace(/^-\s*/, '').trim(),
    status: 'blocked'
  }));
}

// ============== TASK GENERATION ==============

function generateNotionTasks(loops) {
  const tasks = [];
  
  // Convert next actions to tasks
  loops.nextActions.forEach(action => {
    tasks.push({
      name: action.text,
      status: 'Not started',
      priority: 'High',
      source: 'BRAIN_DUMP'
    });
  });
  
  // Convert ideas to "someday/maybe" if not actionable
  loops.ideas.forEach(idea => {
    tasks.push({
      name: `Explore: ${idea.text}`,
      status: 'Someday',
      priority: 'Low',
      source: 'IDEAS'
    });
  });
  
  // Revenue ideas get high priority
  loops.revenueIdeas.forEach(idea => {
    tasks.push({
      name: `Research: ${idea.text}`,
      status: 'Not started',
      priority: 'High',
      source: 'REVENUE'
    });
  });
  
  return tasks;
}

// ============== CLOSURE REPORT ==============

function generateClosureReport(loops) {
  const notionTasks = generateNotionTasks(loops);
  
  const report = `# 🔄 LOOP CLOSURE REPORT

**Generated:** ${new Date().toLocaleString()}

---

## 📊 LOOP INVENTORY

| Category | Count | Status |
|----------|-------|--------|
| Goals | ${loops.goals.length} | ${loops.goals.filter(g => g.complete).length} complete |
| Decisions | ${loops.decisions.length} | ${loops.decisions.filter(d => d.made).length} made |
| Next Actions | ${loops.nextActions.length} | ${loops.nextActions.filter(n => n.status === 'done').length} done |
| Ideas | ${loops.ideas.length} | ${loops.ideas.filter(i => i.status === 'archived').length} archived |
| Revenue Ideas | ${loops.revenueIdeas.length} | ${loops.revenueIdeas.filter(r => r.status === 'validated').length} validated |
| Blockers | ${loops.blockers.length} | ${loops.blockers.filter(b => b.status === 'resolved').length} resolved |

---

## ✅ CLOSED LOOPS THIS SESSION

${loops.decisions.map(d => `- [x] ${d.text}`).join('\n') || 'No decisions to close'}

---

## 📋 PENDING LOOPS

### Goals (${loops.goals.length})
${loops.goals.map(g => `- ${g.text}`).join('\n') || 'No goals defined'}

### Next Actions (${loops.nextActions.length})
${loops.nextActions.map(a => `- [ ] ${a.text}`).join('\n')}

### Ideas (${loops.ideas.length})
${loops.ideas.map(i => `- 💡 ${i.text}`).join('\n')}

### Revenue Ideas (${loops.revenueIdeas.length})
${loops.revenueIdeas.map(r => `- 💰 ${r.text}`).join('\n')}

### Blockers (${loops.blockers.length})
${loops.blockers.map(b => `- 🚧 ${b.text}`).join('\n')}

---

## 📦 NOTION TASKS (Generated)

\`\`\`
${notionTasks.map(t => `${t.status === 'Someday' ? '○' : '○'} ${t.name} #${t.priority}`).join('\n')}
\`\`\`

**Total Tasks:** ${notionTasks.length}
- High Priority: ${notionTasks.filter(t => t.priority === 'High').length}
- Someday/Maybe: ${notionTasks.filter(t => t.status === 'Someday').length}

---

## 🎯 TOMORROW'S FIRST ACTION

${loops.nextActions[0]?.text || 'No actions pending - create BRAIN_DOVE.md entries'}

---

## 🔄 CLOSURE RECOMMENDATIONS

### Today I Can Close
${loops.decisions.slice(0, 3).map(d => `- Make decision: ${d.text}`).join('\n') || '- No pending decisions'}

### Today I Can Start
${loops.nextActions.slice(0, 5).map(a => `- Start: ${a.text}`).join('\n')}

### Today I Can Archive
${loops.ideas.slice(0, 3).map(i => `- Archive: ${i.text}`).join('\n') || '- No old ideas to archive'}

---

## 💡 PERSONAL OPS INSIGHT

**Open Loops:** ${loops.nextActions.length + loops.ideas.length + loops.revenueIdeas.length}

**Recommendation:** 
- If > 10 open loops, pick 3 and either do, delegate, or delete
- Clear BRAIN_DUMP.md weekly to prevent mental clutter
- The goal is zero open loops at day's end

**Quick Wins:**
${loops.blockers.filter(b => b.text.includes('Need')).map(b => 
  `- Resolve: ${b.text.replace('Need ', '')}`
).join('\n') || '- No easy blocker resolutions'}

---

## 📈 PROGRESS SNAPSHOT

| Metric | Value |
|--------|-------|
| Goals Active | ${loops.goals.filter(g => !g.complete).length} |
| Decisions Made | ${loops.decisions.filter(d => d.made).length} |
| Actions Pending | ${loops.nextActions.filter(a => a.status === 'pending').length} |
| Ideas Captured | ${loops.ideas.length} |
| Revenue Paths | ${loops.revenueIdeas.length} |
| Blockers Active | ${loops.blockers.length} |

---

*Generated by Loop Closer*
*Purpose: Close open loops, reduce mental load*
`;

  return report;
}

function main() {
  console.log('\n🔄 LOOP CLOSER\n');
  console.log('📊 Analyzing open loops...\n');
  
  const loops = analyzeLoops();
  const report = generateClosureReport(loops);
  
  writeFileSync(OUTPUT_FILE, report);
  
  // Also update NOTION_TASKS.md if needed
  const notionTasks = generateNotionTasks(loops);
  if (notionTasks.length > 0) {
    writeFileSync(NOTION_TASKS, `# NOTION TASKS - Generated ${new Date().toLocaleDateString()}\n\n` +
      notionTasks.map(t => `- [${t.status === 'Someday' ? ' ' : ' '}] ${t.name} #${t.priority} #${t.source}`).join('\n')
    );
  }
  
  console.log('✅ LOOP CLOSURE COMPLETE\n');
  console.log(`📖 Read report: cat ${OUTPUT_FILE}\n`);
  
  console.log('📊 KEY OUTPUTS:');
  console.log(`   - ${loops.nextActions.length} actions pending`);
  console.log(`   - ${loops.ideas.length} ideas captured`);
  console.log(`   - ${loops.blockers.length} blockers identified`);
  console.log(`   - ${notionTasks.length} tasks for Notion\n`);
  
  console.log('🎯 TOMORROW\'S FIRST ACTION:');
  console.log(`   ${loops.nextActions[0]?.text || 'None defined - add to BRAIN_DUMP.md'}\n`);
  
  console.log('---');
  console.log('LOOP CLOSER COMPLETE');
}

main();
