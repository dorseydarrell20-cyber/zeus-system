/**
 * Autopilot Health Check Script
 * Verifies all autopilot scripts have run and outputs exist
 * 
 * Usage: node scripts/autopilot-health.js
 * Output: Console report + AUTOPILOT_REPORT.md
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const OUTPUT_FILE = path.join(__dirname, '..', 'AUTOPILOT_REPORT.md');
const AUTOPILOT_DIR = path.join(__dirname, '..');

// Required scripts and their expected output files
const REQUIRED_SYSTEMS = [
  {
    name: 'Daily Brief',
    script: 'scripts/daily-brief.js',
    expectedOutput: 'DAILY_BRIEF.md',
    required: true
  },
  {
    name: 'Revenue Autopilot',
    script: 'scripts/revenue-autopilot.js',
    expectedOutput: 'LEADS_PIPELINE.md',
    required: true
  },
  {
    name: 'Revenue Outreach',
    script: 'scripts/revenue_outreach.py',
    expectedOutput: 'revenue-tracker.md',
    required: true
  },
  {
    name: 'Revenue Followup',
    script: 'scripts/revenue_followup.js',
    expectedOutput: 'revenue-tracker.md',
    required: false
  },
  {
    name: 'Music Prep',
    script: 'scripts/music-prep.js',
    expectedOutput: 'MUSIC_SESSION.md',
    required: true
  },
  {
    name: 'Music Weekly Prompt',
    script: 'scripts/music-weekly-prompt.js',
    expectedOutput: 'music-tracker.json',
    required: false
  },
  {
    name: 'Evening Wrap-up',
    script: 'scripts/evening-wrapup.js',
    expectedOutput: 'memory/evening-summary.md',
    required: false
  },
  {
    name: 'Weekly Review',
    script: 'scripts/weekly-review.js',
    expectedOutput: 'memory/weekly-review.md',
    required: false
  },
  {
    name: 'Opportunity Sniper',
    script: 'scripts/opportunity-sniper.js',
    expectedOutput: 'OPPORTUNITIES.md',
    required: false
  },
  {
    name: 'Competitive Intel',
    script: 'scripts/competitive-intel.js',
    expectedOutput: 'market-intel.md',
    required: false
  }
];

function getFileAge(filepath) {
  try {
    const stats = fs.statSync(filepath);
    const ageMs = Date.now() - stats.mtimeMs;
    const ageHours = ageMs / (1000 * 60 * 60);
    return {
      exists: true,
      hoursAgo: Math.round(ageHours * 10) / 10,
      lastModified: stats.mtime.toISOString()
    };
  } catch (e) {
    return { exists: false, hoursAgo: null, lastModified: null };
  }
}

function checkSystem(system) {
  const scriptPath = path.join(AUTOPILOT_DIR, system.script);
  const outputPath = path.join(AUTOPILOT_DIR, system.expectedOutput);
  
  const scriptExists = fs.existsSync(scriptPath);
  const outputInfo = getFileAge(outputPath);
  
  let status = '❌';
  let notes = [];
  
  if (!scriptExists) {
    status = '⚠️';
    notes.push('Script not found');
  } else if (!outputInfo.exists) {
    status = '🔴';
    notes.push('Output file not generated');
  } else if (outputInfo.hoursAgo > 24) {
    status = '🟡';
    notes.push(`Output is ${outputInfo.hoursAgo}h old`);
  } else {
    status = '🟢';
    notes.push(`Output: ${outputInfo.hoursAgo}h ago`);
  }
  
  return {
    ...system,
    scriptExists,
    outputInfo,
    status,
    notes
  };
}

function generateReport(results) {
  const timestamp = new Date().toISOString();
  const healthy = results.filter(r => r.status === '🟢').length;
  const warning = results.filter(r => r.status === '🟡').length;
  const critical = results.filter(r => r.status === '🔴').length;
  const missing = results.filter(r => r.status === '⚠️').length;
  
  let report = `# 🤖 AUTOPILOT HEALTH REPORT

**Generated:** ${timestamp}
**Timezone:** America/Guatemala

---

## 📊 OVERALL STATUS

| Metric | Count |
|--------|-------|
| 🟢 Healthy | ${healthy} |
| 🟡 Warning | ${warning} |
| 🔴 Critical | ${critical} |
| ⚠️ Missing | ${missing} |
| **Total Systems** | ${results.length} |

**Health Score:** ${Math.round((healthy / results.length) * 100)}%

---

## 📋 SYSTEM CHECKS

| Status | System | Script | Output | Notes |
|--------|--------|--------|--------|-------|
`;

  results.forEach(r => {
    const scriptStatus = r.scriptExists ? '✅' : '❌';
    const outputStatus = r.outputInfo.exists ? '✅' : '❌';
    report += `| ${r.status} | ${r.name} | ${scriptStatus} ${r.script} | ${outputStatus} ${r.expectedOutput} | ${r.notes.join(', ')} |\n`;
  });

  report += `
---

## 🎯 ACTION ITEMS

`;
  
  const actionItems = results.filter(r => r.status !== '🟢');
  if (actionItems.length === 0) {
    report += '✅ All systems operational. No immediate action needed.\n';
  } else {
    report += '### Priority Actions:\n';
    actionItems.forEach((r, i) => {
      report += `${i + 1}. **${r.name}**\n`;
      report += `   - Issue: ${r.notes.join(', ')}\n`;
      if (r.scriptExists) {
        report += `   - Run: \`node ${r.script}\`\n`;
      } else {
        report += `   - Script needs to be created\n`;
      }
      report += '\n';
    });
  }

  report += `
---

## 📈 DAILY METRICS

| Metric | Today | Target | Status |
|--------|-------|--------|--------|
| Emails Sent | - | 10 | ⬜ |
| Discovery Calls | - | 1 | ⬜ |
| Music Session | - | 1 | ⬜ |
| Leads Contacted | - | 5 | ⬜ |

---

## 💡 INSIGHTS

- **Strongest System:** ${results.filter(r => r.status === '🟢').map(r => r.name).join(', ') || 'None'}
- **Needs Attention:** ${results.filter(r => r.status === '🔴').map(r => r.name).join(', ') || 'None'}
- **Maintenance Due:** ${results.filter(r => r.status === '🟡').map(r => r.name).join(', ') || 'None'}

---

*Report generated by autopilot-health.js*
*Next check: Tomorrow 8:00 AM*
`;

  return report;
}

function main() {
  console.log('🔍 Running Autopilot Health Check...\n');
  
  const results = REQUIRED_SYSTEMS.map(checkSystem);
  
  // Display summary
  console.log('📊 System Status:');
  results.forEach(r => {
    console.log(`   ${r.status} ${r.name}`);
    console.log(`      ${r.notes.join(', ')}`);
  });
  
  // Generate and save report
  const report = generateReport(results);
  fs.writeFileSync(OUTPUT_FILE, report);
  
  console.log(`\n📄 Report saved to: ${OUTPUT_FILE}`);
  
  // Summary
  const healthy = results.filter(r => r.status === '🟢').length;
  console.log(`\n✅ Health check complete: ${healthy}/${results.length} systems healthy`);
  
  if (results.some(r => r.status === '🔴')) {
    console.log('🚨 CRITICAL: Some systems need immediate attention');
    process.exit(1);
  }
}

main();
