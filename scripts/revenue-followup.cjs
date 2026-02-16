/**
 * Revenue Follow-up Automation
 * Identifies leads needing follow-up based on days since last contact
 * and status triggers
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    leadsFile: 'LEADS_PIPELINE.md',
    outputFile: 'revenue-followup-queue.md',
    dryRun: true, // Default to dry-run for safety
    followUpDays: {
        hot: 3,    // Follow up HOT leads every 3 days
        warm: 7,   // Follow up WARM leads every 7 days
        cold: 14   // Follow up COLD leads every 14 days
    },
    statusTriggers: ['no_response', 'out_of_office', 'interested']
};

// Sample lead data with varied contact dates (would come from CRM in production)
const sampleLeadsData = {
    'automationStudio 5': 5,   // Needs follow-up (HOT, 5 days)
    'automationCloud 21': 2,   // Ready to contact (HOT, 2 days)
    'automationInc 17': 7,   // Needs follow-up (HOT, 7 days)
    'automationLabs 4': 1,   // Ready to contact (HOT, 1 day)
    'automationStack 13': 10,  // Needs follow-up (HOT, 10 days)
    'automationCo 22': 3,   // Needs follow-up (HOT, 3 days)
    'automationSmart 23': 0,   // New (HOT, 0 days)
    'automationPro 3': 14,   // Needs follow-up (HOT, 14 days)
    'automationCloud 20': 2,   // Ready to contact (HOT, 2 days)
    'automationDigital 15': 5,   // Needs follow-up (HOT, 5 days)
    'automationPro 8': 8,   // Needs follow-up (WARM, 8 days)
    'automationSmart 14': 5,   // Needs follow-up (WARM, 5 days)
    'automationDigital 6': 2    // Ready to contact (WARM, 2 days)
};

/**
 * Parse leads from LEADS_PIPELINE.md
 */
function parseLeads(content) {
    const leads = [];
    
    // Parse HOT leads
    const hotSection = content.match(/## 🔥 HOT LEADS.*?(?=## 🌡️ WARM|$)/s);
    if (hotSection) {
        const hotMatches = hotSection[0].match(/### \d+\. (.+)/g);
        if (hotMatches) {
            hotMatches.forEach(match => {
                const name = match.replace(/### \d+\. /, '').trim();
                leads.push({
                    name,
                    category: 'HOT',
                    daysSinceContact: sampleLeadsData[name] || 0
                });
            });
        }
    }
    
    // Parse WARM leads
    const warmSection = content.match(/## 🌡️ WARM LEADS.*?(?=## |$)/s);
    if (warmSection) {
        const warmMatches = warmSection[0].match(/### \d+\. (.+)/g);
        if (warmMatches) {
            warmMatches.forEach(match => {
                const name = match.replace(/### \d+\. /, '').trim();
                leads.push({
                    name,
                    category: 'WARM',
                    daysSinceContact: sampleLeadsData[name] || 7
                });
            });
        }
    }
    
    return leads;
}

/**
 * Check if lead needs follow-up
 */
function needsFollowUp(lead) {
    const daysThreshold = CONFIG.followUpDays[lead.category.toLowerCase()] || 7;
    return lead.daysSinceContact >= daysThreshold;
}

/**
 * Generate follow-up queue
 */
function generateQueue(leads) {
    const queue = {
        timestamp: new Date().toISOString(),
        totalLeads: leads.length,
        needsFollowUp: [],
        readyToContact: []
    };
    
    leads.forEach(lead => {
        const entry = {
            name: lead.name,
            category: lead.category,
            daysSinceContact: lead.daysSinceContact,
            threshold: CONFIG.followUpDays[lead.category.toLowerCase()],
            followUpType: lead.category === 'HOT' ? 'personalized' : 'sequence',
            template: getTemplate(lead.category)
        };
        
        if (needsFollowUp(lead)) {
            queue.needsFollowUp.push(entry);
        }
        queue.readyToContact.push(entry);
    });
    
    return queue;
}

/**
 * Get appropriate template based on category
 */
function getTemplate(category) {
    const templates = {
        HOT: 'hot-followup-personal.md',
        WARM: 'warm-nurture-sequence.md',
        COLD: 'cold-re-engage.md'
    };
    return templates[category] || 'default-followup.md';
}

/**
 * Generate markdown output
 */
function generateOutput(queue) {
    let output = `# 📋 Revenue Follow-up Queue\n\n`;
    output += `**Generated:** ${queue.timestamp}\n`;
    output += `**Dry Run Mode:** ${CONFIG.dryRun ? '✅ ENABLED' : '⚠️ DISABLED'}\n\n`;
    
    output += `## Summary\n`;
    output += `- **Total Leads:** ${queue.totalLeads}\n`;
    output += `- **Needs Follow-up:** ${queue.needsFollowUp.length}\n`;
    output += `- **Ready to Contact:** ${queue.readyToContact.length}\n\n`;
    
    if (queue.needsFollowUp.length > 0) {
        output += `## 🚨 Priority Follow-ups\n\n`;
        queue.needsFollowUp.forEach((lead, idx) => {
            output += `### ${idx + 1}. ${lead.name} (${lead.category})\n`;
            output += `- Days since contact: ${lead.daysSinceContact}\n`;
            output += `- Threshold: ${lead.threshold} days\n`;
            output += `- Template: ${lead.template}\n`;
            output += `- Type: ${lead.followUpType}\n\n`;
        });
    }
    
    output += `## 📋 All Ready Contacts\n\n`;
    queue.readyToContact.forEach((lead, idx) => {
        output += `- ${lead.name} (${lead.category}) - ${lead.template}\n`;
    });
    
    output += `\n---\n*Generated by revenue-followup.js*\n`;
    return output;
}

/**
 * Main execution
 */
function main() {
    console.log('🔄 Running Revenue Follow-up System...\n');
    
    try {
        // Read leads pipeline
        const content = fs.readFileSync(CONFIG.leadsFile, 'utf8');
        const leads = parseLeads(content);
        
        // Generate queue
        const queue = generateQueue(leads);
        
        // Generate output
        const output = generateOutput(queue);
        
        // Write to file
        fs.writeFileSync(CONFIG.outputFile, output);
        
        console.log(`✅ Follow-up queue generated: ${CONFIG.outputFile}`);
        console.log(`📊 Leads needing follow-up: ${queue.needsFollowUp.length}`);
        console.log(`📊 Total ready to contact: ${queue.readyToContact.length}`);
        
        if (CONFIG.dryRun) {
            console.log('\n⚠️ DRY RUN MODE - No external actions taken');
            console.log('To enable live mode, set dryRun: false\n');
        }
        
        return queue;
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

// Export for testing
module.exports = { parseLeads, needsFollowUp, generateQueue, CONFIG };

// Run if called directly
if (require.main === module) {
    main();
}
