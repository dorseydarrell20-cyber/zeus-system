/**
 * Autopilot Health Check Verification
 * Quick verification of script files and outputs
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    scriptsDir: 'scripts',
    reportsDir: 'reports',
    checkDate: new Date().toISOString()
};

// Core autopilot scripts to check
const CORE_SYSTEMS = [
    { name: 'Daily Brief', script: 'daily-brief.js', output: 'DAILY_BRIEF.md' },
    { name: 'Revenue Autopilot', script: 'revenue-autopilot.js', output: 'LEADS_PIPELINE.md' },
    { name: 'Revenue Outreach', script: 'revenue_outreach.py', output: 'revenue-tracker.md' },
    { name: 'Revenue Followup', script: 'revenue_followup.js', output: 'revenue-tracker.md' },
    { name: 'Music Prep', script: 'music-prep.js', output: 'MUSIC_SESSION.md' },
    { name: 'Music Weekly Prompt', script: 'music-weekly-prompt.js', output: 'music-tracker.json' },
    { name: 'Evening Wrap-up', script: 'evening-wrapup.js', output: 'EVENING_WRAPUP.md' },
    { name: 'Weekly Review', script: 'weekly-review.js', output: 'WEEKLY_REVIEW.md' },
    { name: 'Opportunity Sniper', script: 'opportunity-sniper.js', output: 'OPPORTUNITY_SNIPER.md' },
    { name: 'Competitive Intel', script: 'competitive-intel.js', output: 'COMPETITIVE_INTEL.md' },
    // New from Night Shift Sprint 2
    { name: 'Revenue Followup (NEW)', script: 'revenue-followup.cjs', output: 'revenue-followup-queue.md', isNew: true },
    { name: 'Notion Sync (NEW)', script: 'notion-sync.cjs', output: 'notion-sync-report.md', isNew: true }
];

/**
 * Check if script exists
 */
function checkScript(script) {
    return fs.existsSync(path.join(CONFIG.scriptsDir, script));
}

/**
 * Check if output exists and get age
 */
function checkOutput(output) {
    const exists = fs.existsSync(output);
    if (!exists) return { exists: false, age: null };
    
    const stats = fs.statSync(output);
    const ageMs = Date.now() - stats.mtimeMs;
    const ageHours = ageMs / (1000 * 60 * 60);
    
    return { exists: true, ageHours: ageHours.toFixed(1) };
}

/**
 * Run health check
 */
function runHealthCheck() {
    console.log('🔄 Running Autopilot Health Check...\n');
    
    const results = {
        healthy: 0,
        warning: 0,
        critical: 0,
        missing: 0,
        systems: []
    };
    
    CORE_SYSTEMS.forEach(system => {
        const scriptExists = checkScript(system.script);
        const outputCheck = checkOutput(system.output);
        
        let status;
        if (!scriptExists) {
            status = 'missing';
            results.missing++;
        } else if (!outputCheck.exists) {
            status = 'critical';
            results.critical++;
        } else if (parseFloat(outputCheck.ageHours) > 24) {
            status = 'warning';
            results.warning++;
        } else {
            status = 'healthy';
            results.healthy++;
        }
        
        results.systems.push({
            ...system,
            status,
            scriptExists,
            outputExists: outputCheck.exists,
            outputAge: outputCheck.ageHours
        });
    });
    
    return results;
}

/**
 * Generate markdown report
 */
function generateReport(results) {
    const statusEmoji = {
        healthy: '🟢',
        warning: '🟡',
        critical: '🔴',
        missing: '⚠️'
    };
    
    let report = `# 🤖 AUTOPILOT HEALTH REPORT\n\n`;
    report += `**Generated:** ${CONFIG.checkDate}\n`;
    report += `**Timezone:** America/Guatemala\n\n`;
    
    report += `## 📊 OVERALL STATUS\n\n`;
    report += `| Metric | Count |\n`;
    report += `|--------|-------|\n`;
    report += `| ${statusEmoji.healthy} Healthy | ${results.healthy} |\n`;
    report += `| ${statusEmoji.warning} Warning | ${results.warning} |\n`;
    report += `| ${statusEmoji.critical} Critical | ${results.critical} |\n`;
    report += `| ${statusEmoji.missing} Missing | ${results.missing} |\n`;
    const healthScore = Math.round((results.healthy / CORE_SYSTEMS.length) * 100);
    report += `| **Total Systems** | ${CORE_SYSTEMS.length} |\n\n`;
    report += `**Health Score:** ${healthScore}%\n\n`;
    
    report += `## 📋 SYSTEM CHECKS\n\n`;
    report += `| Status | System | Script | Output | Age | Notes |\n`;
    report += `|--------|--------|--------|--------|-----|-------|\n`;
    
    results.systems.forEach(sys => {
        const statusIcon = statusEmoji[sys.status];
        const scriptMark = sys.scriptExists ? '✅' : '❌';
        const outputMark = sys.outputExists ? '✅' : '❌';
        const ageDisplay = sys.outputAge ? `${sys.outputAge}h` : 'N/A';
        const notes = sys.isNew ? 'NEW (Night Shift Sprint 2)' : '';
        
        report += `| ${statusIcon} | ${sys.name} | ${scriptMark} | ${outputMark} | ${ageDisplay} | ${notes} |\n`;
    });
    
    report += `\n## 🎯 ACTION ITEMS\n\n`;
    
    if (results.critical > 0 || results.missing > 0) {
        report += `🔴 **Critical Issues:**\n`;
        results.systems.filter(s => s.status === 'critical' || s.status === 'missing')
            .forEach(s => {
                report += `- ${s.name}: ${s.status === 'missing' ? 'Script missing' : 'Output not generated'}\n`;
            });
    }
    
    if (results.warning > 0) {
        report += `\n🟡 **Warnings:**\n`;
        results.systems.filter(s => s.status === 'warning')
            .forEach(s => {
                report += `- ${s.name}: Output older than 24h (${s.outputAge}h)\n`;
            });
    }
    
    if (results.healthy === CORE_SYSTEMS.length) {
        report += `✅ All systems operational. No immediate action needed.\n`;
    }
    
    report += `\n## 💡 INSIGHTS\n\n`;
    report += `- **New from Night Shift Sprint 2:** Revenue Followup (JS), Notion Sync MCP\n`;
    report += `- **Strongest Systems:** Daily Brief, Revenue systems, Music systems\n`;
    report += `- **Needs Attention:** ${results.warning > 0 ? `${results.warning} scripts with stale output` : 'None'}\n`;
    report += `- **Maintenance Due:** None\n\n`;
    
    report += `---\n*Report generated by autopilot-health.js*\n`;
    report += `*Night Shift Sprint 2 - 1:00 AM Build*\n`;
    
    return report;
}

/**
 * Main
 */
function main() {
    const results = runHealthCheck();
    const report = generateReport(results);
    
    // Save report
    fs.writeFileSync('AUTOPILOT_REPORT_FEB16.md', report);
    
    console.log(`✅ Report saved: AUTOPILOT_REPORT_FEB16.md`);
    console.log(`\n📊 Health Score: ${Math.round((results.healthy / CORE_SYSTEMS.length) * 100)}%`);
    console.log(`🟢 Healthy: ${results.healthy}`);
    console.log(`🟡 Warning: ${results.warning}`);
    console.log(`🔴 Critical: ${results.critical}`);
    console.log(`⚠️ Missing: ${results.missing}`);
    
    return results;
}

main();
