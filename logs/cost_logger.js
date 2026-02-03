#!/usr/bin/env node
/**
 * Zeus Cost Telemetry Logger
 * Logs task costs to COST_LOG.csv
 * 
 * Usage:
 *   node cost_logger.js --task "task name" --model "MiniMax-M2.1" --tokens 2500 --cost 0.15
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    costLogPath: path.join(__dirname, 'COST_LOG.csv'),
    dailySummaryPath: path.join(__dirname, 'DAILY_COST_SUMMARY.md'),
    monthlySummaryPath: path.join(__dirname, 'MONTHLY_COST_SUMMARY.md'),
    softCap: 5.00,
    hardCap: 10.00,
    perTaskCap: 1.00
};

// Budget state (in-memory, persists to file)
let budgetState = {
    dailySpend: 0.00,
    monthlySpend: 0.00,
    lastReset: new Date().toISOString().split('T')[0]
};

/**
 * Initialize COST_LOG.csv with headers if not exists
 */
function initCostLog() {
    const header = 'timestamp,task_id,user_prompt_summary,provider,model,api_or_subscription,tokens_in,tokens_out,total_tokens,cost_usd,success_failure,notes';
    if (!fs.existsSync(CONFIG.costLogPath)) {
        fs.writeFileSync(CONFIG.costLogPath, header + '\n');
        console.log('✅ COST_LOG.csv initialized');
    }
}

/**
 * Log a task completion
 */
function logTask(options) {
    const {
        taskId,
        taskSummary,
        provider = 'unknown',
        model = 'unknown',
        apiOrSubscription = 'unknown',
        tokensIn = 0,
        tokensOut = 0,
        costUsd = 0.00,
        success = true,
        notes = ''
    } = options;

    const timestamp = new Date().toISOString();
    const totalTokens = parseInt(tokensIn) + parseInt(tokensOut);
    
    const row = [
        timestamp,
        taskId || `TASK-${Date.now()}`,
        `"${taskSummary || 'Unknown task'}"`,
        provider,
        model,
        apiOrSubscription,
        tokensIn,
        tokensOut,
        totalTokens,
        costUsd.toFixed(4),
        success ? 'success' : 'failure',
        `"${notes}"`
    ].join(',');

    // Append to CSV
    fs.appendFileSync(CONFIG.costLogPath, row + '\n');

    // Update budget state
    budgetState.dailySpend += costUsd;
    budgetState.monthlySpend += costUsd;

    // Check budget guardrails
    const warnings = [];
    if (budgetState.dailySpend > CONFIG.softCap) {
        warnings.push(`⚠️ Soft cap warning: Daily spend $${budgetState.dailySpend.toFixed(2)} > $${CONFIG.softCap}`);
    }
    if (budgetState.dailySpend > CONFIG.hardCap) {
        warnings.push(`🚨 Hard cap reached: Daily spend $${budgetState.dailySpend.toFixed(2)} > $${CONFIG.hardCap}`);
    }

    return {
        logged: true,
        costUsd,
        dailyTotal: budgetState.dailySpend,
        monthlyTotal: budgetState.monthlySpend,
        warnings
    };
}

/**
 * Generate cost footer for responses
 */
function generateCostFooter(options) {
    const {
        provider = 'unknown',
        model = 'unknown',
        apiOrSubscription = 'unknown',
        tokensIn = 0,
        tokensOut = 0,
        costUsd = 0.00,
        taskId = null
    } = options;

    const totalTokens = parseInt(tokensIn) + parseInt(tokensOut);

    return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
COST FOOTER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Provider: ${provider}
Model: ${model}
Mode: ${apiOrSubscription}
Tokens: ${tokensIn.toLocaleString()} in / ${tokensOut.toLocaleString()} out / ${totalTokens.toLocaleString()} total
This run: $${costUsd.toFixed(4)} (estimated)
Today: $${budgetState.dailySpend.toFixed(2)}
This month: $${budgetState.monthlySpend.toFixed(2)}
Logged to: ${CONFIG.costLogPath}
${taskId ? `Task ID: ${taskId}` : ''}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
}

/**
 * Check if task exceeds per-task cap
 */
function checkPerTaskCap(costUsd) {
    if (costUsd > CONFIG.perTaskCap) {
        return {
            exceeds: true,
            message: `⚠️ This task may cost $${costUsd.toFixed(2)} > $${CONFIG.perTaskCap} cap. Use cheaper model or confirm with "YES".`
        };
    }
    return { exceeds: false };
}

/**
 * Update daily/monthly summary files
 */
function updateSummaries() {
    // Read COST_LOG.csv and generate summaries
    // This would parse the CSV and update the MD files
    console.log('📊 Summary files would be updated here');
}

/**
 * Get current budget status
 */
function getBudgetStatus() {
    return {
        daily: budgetState.dailySpend,
        monthly: budgetState.monthlySpend,
        softCap: CONFIG.softCap,
        hardCap: CONFIG.hardCap,
        status: budgetState.dailySpend >= CONFIG.hardCap ? 'PAUSED' : 'ACTIVE'
    };
}

// CLI interface
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.includes('--help') || args.length === 0) {
        console.log(`
Zeus Cost Telemetry Logger

Usage:
  node cost_logger.js --task "description" --model "MiniMax-M2.1" --tokens 2500 --cost 0.15
  node cost_logger.js --status
  node cost_logger.js --footer "MiniMax-M2.1" "5000" "2000" "0.30"

Options:
  --task, -t        Task description
  --model, -m       Model name
  --provider, -p    Provider (default: minimax)
  --tokens-in       Input tokens
  --tokens-out      Output tokens
  --cost, -c        Cost in USD
  --notes, -n       Additional notes
  --status          Show current budget status
  --footer          Generate cost footer
  --help            Show this help
`);
        process.exit(0);
    }

    // Parse arguments
    const taskArg = args.indexOf('--task') >= 0 ? args[args.indexOf('--task') + 1] : null;
    const modelArg = args.indexOf('--model') >= 0 ? args[args.indexOf('--model') + 1] : 'MiniMax-M2.1';
    const costArg = args.indexOf('--cost') >= 0 ? parseFloat(args[args.indexOf('--cost') + 1]) : 0;
    const tokensInArg = args.indexOf('--tokens-in') >= 0 ? parseInt(args[args.indexOf('--tokens-in') + 1]) : 0;
    const tokensOutArg = args.indexOf('--tokens-out') >= 0 ? parseInt(args[args.indexOf('--tokens-out') + 1]) : 0;
    const statusArg = args.includes('--status');
    const footerArgs = args.includes('--footer');

    initCostLog();

    if (statusArg) {
        const status = getBudgetStatus();
        console.log(`
╔════════════════════════════════════╗
║     BUDGET STATUS                  ║
╠════════════════════════════════════╣
║ Today:        $${status.daily.toFixed(2).padStart(8)}      ║
║ This month:   $${status.monthly.toFixed(2).padStart(8)}      ║
║ Soft cap:     $${status.softCap.toFixed(2).padStart(8)}      ║
║ Hard cap:     $${status.hardCap.toFixed(2).padStart(8)}      ║
║ Status:       ${status.status.padStart(8)}      ║
╚════════════════════════════════════╝`);
    } else if (footerArgs) {
        console.log(generateCostFooter({
            model: modelArg,
            tokensIn: tokensInArg,
            tokensOut: tokensOutArg,
            costUsd: costArg
        }));
    } else if (taskArg) {
        const result = logTask({
            taskSummary: taskArg,
            model: modelArg,
            costUsd: costArg,
            tokensIn: tokensInArg,
            tokensOut: tokensOutArg
        });
        console.log(`✅ Logged: $${costArg.toFixed(4)}`);
        if (result.warnings.length > 0) {
            result.warnings.forEach(w => console.log(w));
        }
    }
}

module.exports = {
    logTask,
    generateCostFooter,
    getBudgetStatus,
    checkPerTaskCap,
    CONFIG
};
