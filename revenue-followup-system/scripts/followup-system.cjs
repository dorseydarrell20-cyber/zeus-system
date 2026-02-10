/**
 * Revenue Outreach Follow-up System
 * 
 * Configurable reminder logic for following up with leads.
 * Supports dry-run mode for safe testing.
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG_PATH = path.join(__dirname, '..', 'config', 'followup-config.json');
const LOG_PATH = path.join(__dirname, '..', 'logs', 'followup-log.json');

// Default intervals (in days)
const DEFAULT_INTERVALS = [3, 7, 14];

/**
 * Load configuration or use defaults
 */
function loadConfig() {
    if (fs.existsSync(CONFIG_PATH)) {
        try {
            return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
        } catch (e) {
            console.error('Error loading config, using defaults');
        }
    }
    return {
        intervals: DEFAULT_INTERVALS,
        dryRun: true,
        leadDatabasePath: './leads.json',
        maxFollowups: 3
    };
}

/**
 * Calculate follow-up number based on last contact date
 */
function calculateFollowupNumber(lastContactDate, intervals) {
    const daysSinceContact = Math.floor(
        (Date.now() - new Date(lastContactDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    for (let i = 0; i < intervals.length; i++) {
        if (daysSinceContact < intervals[i]) {
            return i; // Next follow-up index
        }
    }
    return intervals.length; // Beyond all intervals
}

/**
 * Get leads due for follow-up
 */
function getLeadsDueForFollowup(leads, intervals, maxFollowups) {
    const dueLeads = [];
    
    leads.forEach(lead => {
        if (lead.followupsCompleted >= maxFollowups) {
            return; // Skip if max follow-ups reached
        }
        
        const followupNum = calculateFollowupNumber(lead.lastContactDate, intervals);
        
        if (followupNum > lead.followupsCompleted) {
            dueLeads.push({
                ...lead,
                followupNumber: followupNum + 1,
                daysSinceLastContact: Math.floor(
                    (Date.now() - new Date(lead.lastContactDate).getTime()) / (1000 * 60 * 60 * 24)
                )
            });
        }
    });
    
    return dueLeads.sort((a, b) => a.daysSinceLastContact - b.daysSinceLastContact);
}

/**
 * Generate follow-up message template
 */
function generateFollowupMessage(lead, interval) {
    const templates = {
        1: {
            subject: `Following up - ${lead.company || lead.name}`,
            body: `Hi ${lead.name},\n\nJust wanted to circle back on my previous message about ${lead.topic || 'our conversation'}.\n\nWould love to discuss how we can help with ${lead.interest || 'your needs'}.\n\nBest regards`
        },
        2: {
            subject: `Quick check-in - ${lead.company || lead.name}`,
            body: `Hi ${lead.name},\n\nFollowing up again - I know things get busy, but wanted to make sure you saw my previous message.\n\nHappy to schedule a quick call at your convenience.\n\nBest`
        },
        3: {
            subject: `Last touch - ${lead.company || lead.name}`,
            body: `Hi ${lead.name},\n\nThis is my last follow-up on this topic. If you're still interested, I'd love to connect. Otherwise, no worries!\n\nWe'll leave the door open if you want to discuss in the future.\n\nBest regards`
        }
    };
    
    const template = templates[interval] || templates[1];
    return {
        ...template,
        intervalDays: interval
    };
}

/**
 * Main execution function
 */
function runFollowupSystem(dryRun = true) {
    console.log('='.repeat(50));
    console.log('REVENUE OUTREACH FOLLOW-UP SYSTEM');
    console.log('='.repeat(50));
    console.log(`Mode: ${dryRun ? 'DRY RUN (no changes)' : 'LIVE'}`);
    console.log(`Time: ${new Date().toISOString()}`);
    console.log('');
    
    const config = loadConfig();
    config.dryRun = dryRun; // Ensure config matches runtime
    
    // Load leads (placeholder - would integrate with Notion/CRM in production)
    const leadsPath = path.join(__dirname, '..', config.leadDatabasePath);
    let leads = [];
    
    if (fs.existsSync(leadsPath)) {
        try {
            leads = JSON.parse(fs.readFileSync(leadsPath, 'utf8'));
        } catch (e) {
            console.error('Error loading leads database');
        }
    }
    
    const dueLeads = getLeadsDueForFollowup(leads, config.intervals, config.maxFollowups);
    
    console.log(`Total leads in database: ${leads.length}`);
    console.log(`Leads due for follow-up: ${dueLeads.length}`);
    console.log('');
    
    if (dueLeads.length === 0) {
        console.log('No leads currently due for follow-up.');
        return;
    }
    
    console.log('DUE FOR FOLLOW-UP:');
    console.log('-'.repeat(50));
    
    dueLeads.forEach((lead, index) => {
        const message = generateFollowupMessage(lead, lead.followupNumber);
        console.log(`\n${index + 1}. ${lead.name} (${lead.company || 'N/A'})`);
        console.log(`   Days since last contact: ${lead.daysSinceLastContact}`);
        console.log(`   Follow-up #${lead.followupNumber} (Interval: ${config.intervals[lead.followupNumber - 1]} days)`);
        console.log(`   Subject: ${message.subject}`);
        console.log(`   Message preview: ${message.body.substring(0, 80)}...`);
        
        if (!dryRun) {
            // In live mode, would actually send the message
            console.log(`   [WOULD SEND EMAIL]`);
            lead.followupsCompleted = lead.followupNumber;
            lead.lastFollowupDate = new Date().toISOString();
        } else {
            console.log(`   [DRY RUN - Would send email]`);
        }
    });
    
    // Save updated leads if not dry run
    if (!dryRun) {
        fs.writeFileSync(leadsPath, JSON.stringify(leads, null, 2));
        console.log('\nLeads database updated.');
    }
    
    // Log execution
    const logEntry = {
        timestamp: new Date().toISOString(),
        dryRun,
        leadsScanned: leads.length,
        leadsNotified: dueLeads.length,
        leadsUpdated: dryRun ? 0 : dueLeads.length
    };
    
    const logs = fs.existsSync(LOG_PATH) 
        ? JSON.parse(fs.readFileSync(LOG_PATH, 'utf8'))
        : [];
    logs.push(logEntry);
    
    // Keep only last 100 log entries
    if (logs.length > 100) {
        logs.splice(0, logs.length - 100);
    }
    
    fs.writeFileSync(LOG_PATH, JSON.stringify(logs, null, 2));
    
    console.log('\n' + '='.repeat(50));
    console.log('Execution complete.');
    console.log('='.repeat(50));
}

// CLI interface
const args = process.argv.slice(2);
const dryRun = !args.includes('--live');

runFollowupSystem(dryRun);
