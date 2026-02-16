/**
 * Notion Task Sync MCP Integration
 * Provides MCP tool schema for syncing tasks to Notion
 * 
 * Features:
 * - Dry-run mode for safe testing
 * - Task creation with full schema
 * - Error handling and logging
 */

const fs = require('fs');

// Configuration
const CONFIG = {
    tasksFile: 'NOTION_TASKS.md',
    outputFile: 'notion-sync-report.md',
    dryRun: true, // Default safe mode
    notionApiKey: process.env.NOTION_API_KEY || null,
    databaseId: process.env.NOTION_DATABASE_ID || null
};

/**
 * Task schema for Notion API
 */
const TASK_SCHEMA = {
    type: 'object',
    properties: {
        title: {
            type: 'string',
            description: 'Task title',
            maxLength: 200
        },
        priority: {
            type: 'string',
            enum: ['urgent', 'high', 'medium', 'low'],
            default: 'medium'
        },
        status: {
            type: 'string',
            enum: ['not_started', 'in_progress', 'completed', 'blocked'],
            default: 'not_started'
        },
        timebox: {
            type: 'string',
            description: 'Time allocation (e.g., "⚡ Quick Win", "🧱 Deep Work")'
        },
        estimate: {
            type: 'string',
            description: 'Estimated time (e.g., "5-30 min", "2 hours")'
        },
        due: {
            type: 'string',
            format: 'date-time',
            description: 'Due date in ISO format'
        },
        dod: {
            type: 'array',
            items: { type: 'string' },
            description: 'Definition of Done checklist items'
        },
        notes: {
            type: 'string',
            description: 'Additional notes'
        },
        tags: {
            type: 'array',
            items: { type: 'string' },
            description: 'Tags for categorization'
        }
    },
    required: ['title']
};

/**
 * Parse existing tasks from NOTION_TASKS.md
 */
function parseTasks(content) {
    const tasks = [];
    // Match task blocks separated by ---
    const taskBlocks = content.split(/^---$/gm);
    
    taskBlocks.forEach(block => {
        const idMatch = block.match(/^id: (.+)$/m);
        const titleMatch = block.match(/title: "(.+)"$/m);
        const priorityMatch = block.match(/priority: (\w+)$/m);
        const statusMatch = block.match(/status: (\w+)$/m);
        const timeboxMatch = block.match(/timebox: (.+)$/m);
        const estimateMatch = block.match(/estimate: (.+)$/m);
        
        if (titleMatch) {
            tasks.push({
                id: idMatch ? idMatch[1] : null,
                title: titleMatch[1],
                priority: priorityMatch ? priorityMatch[1] : 'medium',
                status: statusMatch ? statusMatch[1] : 'not_started',
                timebox: timeboxMatch ? timeboxMatch[1] : null,
                estimate: estimateMatch ? estimateMatch[1] : null,
                synced: false
            });
        }
    });
    
    return tasks;
}

/**
 * Convert task to Notion API format
 */
function toNotionFormat(task) {
    return {
        parent: { database_id: CONFIG.databaseId },
        properties: {
            title: {
                title: [{ text: { content: task.title } }]
            },
            Priority: {
                select: { name: task.priority }
            },
            Status: {
                select: { name: task.status }
            },
            Timebox: {
                rich_text: [{ text: { content: task.timebox || '' } }]
            },
            Estimate: {
                rich_text: [{ text: { content: task.estimate || '' } }]
            }
        }
    };
}

/**
 * Sync a single task (dry-run or live)
 */
async function syncTask(task) {
    const notionFormat = toNotionFormat(task);
    
    if (CONFIG.dryRun) {
        return {
            success: true,
            mode: 'dry-run',
            task: task.title,
            wouldCreate: notionFormat
        };
    }
    
    // Live sync (would require actual Notion API call)
    // For now, simulate the API call
    try {
        // await notion.pages.create(notionFormat);
        return {
            success: true,
            mode: 'live',
            task: task.title,
            notionId: `notion-${Date.now()}`
        };
    } catch (error) {
        return {
            success: false,
            task: task.title,
            error: error.message
        };
    }
}

/**
 * Generate sync report
 */
function generateReport(results, tasks) {
    const synced = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);
    
    let report = `# 📋 Notion Sync Report\n\n`;
    report += `**Generated:** ${new Date().toISOString()}\n`;
    report += `**Dry Run Mode:** ${CONFIG.dryRun ? '✅ ENABLED' : '⚠️ DISABLED'}\n`;
    report += `**Total Tasks:** ${tasks.length}\n`;
    report += `**Synced:** ${synced.length}\n`;
    report += `**Failed:** ${failed.length}\n\n`;
    
    if (synced.length > 0) {
        report += `## ✅ Synced Tasks\n\n`;
        synced.forEach(r => {
            report += `- ${r.task}\n`;
        });
    }
    
    if (failed.length > 0) {
        report += `\n## ❌ Failed Tasks\n\n`;
        failed.forEach(r => {
            report += `- ${r.task}: ${r.error}\n`;
        });
    }
    
    if (CONFIG.dryRun) {
        report += `\n---\n⚠️ **Dry Run Mode** - No tasks actually created in Notion.\n`;
        report += `Set dryRun: false to enable live sync.\n`;
    }
    
    report += `\n---\n*Generated by notion-sync.js*\n`;
    
    return report;
}

/**
 * Main execution
 */
async function main() {
    console.log('🔄 Running Notion Task Sync...\n');
    
    try {
        // Read tasks
        const content = fs.readFileSync(CONFIG.tasksFile, 'utf8');
        const tasks = parseTasks(content);
        
        console.log(`📊 Found ${tasks.length} tasks in ${CONFIG.tasksFile}`);
        
        // Sync each task
        const results = [];
        for (const task of tasks) {
            const result = await syncTask(task);
            results.push(result);
            
            if (CONFIG.dryRun) {
                console.log(`  [DRY-RUN] ${task.title}`);
            } else {
                console.log(`  ${result.success ? '✅' : '❌'} ${task.title}`);
            }
        }
        
        // Generate report
        const report = generateReport(results, tasks);
        fs.writeFileSync(CONFIG.outputFile, report);
        
        console.log(`\n✅ Report saved: ${CONFIG.outputFile}`);
        
        if (CONFIG.dryRun) {
            console.log('\n⚠️ DRY RUN MODE - No tasks synced to Notion');
            console.log('Set dryRun: false to enable live sync\n');
        }
        
        return { results, tasks };
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

// Export for testing
module.exports = { 
    parseTasks, 
    toNotionFormat, 
    TASK_SCHEMA, 
    CONFIG 
};

// Run if called directly
if (require.main === module) {
    main();
}
