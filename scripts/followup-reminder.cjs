/**
 * Follow-up Reminder System - LEADS_PIPELINE.md Integration
 * Reads leads from markdown pipeline, calculates follow-up status, generates reminders
 */

const fs = require('fs');
const path = require('path');

/**
 * Parse LEADS_PIPELINE.md to extract lead data
 * @param {string} filePath - Path to LEADS_PIPELINE.md
 * @returns {Array} Array of lead objects
 */
/**
 * Parse LEADS_PIPELINE.md to extract lead data
 * @param {string} filePath - Path to LEADS_PIPELINE.md
 * @returns {Array} Array of lead objects
 */
function parseLeadsPipeline(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const leads = [];
  
  // Find all section headers (## at start of line)
  const headerPositions = [];
  let match;
  const headerRegex = /^## /gm;
  while ((match = headerRegex.exec(content)) !== null) {
    headerPositions.push({ pos: match.index, line: content.substring(match.index, match.index + 60) });
  }
  
  // Parse HOT leads section
  const hotStart = content.indexOf('🔥 HOT LEADS');
  if (hotStart >= 0) {
    const hotEnd = headerPositions.find(h => h.pos > hotStart && h.line.includes('LEADS') && h.pos !== hotStart);
    const hotSection = content.substring(hotStart, hotEnd ? hotEnd.pos : content.length);
    leads.push(...parseLeadSection(hotSection, 'HOT'));
  }
  
  // Parse WARM leads section
  const warmStart = content.indexOf('🌡️ WARM LEADS');
  if (warmStart >= 0) {
    const warmEnd = headerPositions.find(h => h.pos > warmStart && h.line.includes('LEADS') && h.pos !== warmStart);
    const warmSection = content.substring(warmStart, warmEnd ? warmEnd.pos : content.length);
    leads.push(...parseLeadSection(warmSection, 'WARM'));
  }
  
  // Parse Cold leads section
  const coldStart = content.indexOf('❄️ COLD LEADS');
  if (coldStart >= 0) {
    const coldEnd = headerPositions.find(h => h.pos > coldStart && h.line.includes('LEADS') && h.pos !== coldStart);
    const coldSection = content.substring(coldStart, coldEnd ? coldEnd.pos : content.length);
    leads.push(...parseLeadSection(coldSection, 'COLD'));
  }
  
  return leads;
}

/**
 * Parse a lead section (HOT/WARM/COLD)
 * @param {string} section - Markdown section content
 * @param {string} tier - Lead tier (HOT/WARM/COLD)
 * @returns {Array} Array of lead objects
 */
function parseLeadSection(section, tier) {
  const leads = [];
  
  // Split by ### followed by number (lead headers)
  const parts = section.split(/### \d+\.\s+/);
  
  for (const part of parts) {
    if (!part.trim() || part.includes('LEADS')) continue;
    
    const lines = part.split('\n').map(l => l.trim()).filter(l => l);
    if (lines.length === 0) continue;
    
    const lead = {
      id: null,
      company: null,
      contact: null,
      email: null,
      source: null,
      score: 0,
      status: 'new',
      tier,
      lastContact: null,
      outreachHistory: []
    };
    
    // First non-empty line is company name
    for (const line of lines) {
      // Skip pipeline headers
      if (line.toLowerCase().includes('leads') && line.startsWith('#')) continue;
      
      // Extract company from line without bullet
      const cleanLine = line.replace(/^[-*]\s*/, '').trim();
      if (cleanLine && !lead.company) {
        lead.company = cleanLine;
        lead.id = `lead-${lead.company.toLowerCase().replace(/\s+/g, '-')}`;
      }
      
      // Extract fields from bullet points
      const contactMatch = line.match(/\*\*Contact:\*\*\s*(.+)/);
      if (contactMatch) lead.contact = contactMatch[1].trim();
      
      const emailMatch = line.match(/\*\*Email:\*\*\s*(.+)/);
      if (emailMatch) lead.email = emailMatch[1].trim();
      
      const sourceMatch = line.match(/\*\*Source:\*\*\s*(.+)/);
      if (sourceMatch) lead.source = sourceMatch[1].trim();
      
      const scoreMatch = line.match(/\*\*Score:\*\*\s*(\d+)/);
      if (scoreMatch) lead.score = parseInt(scoreMatch[1], 10);
    }
    
    if (lead.company && lead.email) {
      leads.push(lead);
    }
  }
  
  return leads;
}

/**
 * Calculate days since last contact
 * @param {Object} lead - Lead object
 * @returns {number|null} Days since last contact or null if never contacted
 */
function daysSinceLastContact(lead) {
  if (!lead.lastContact && (!lead.outreachHistory || lead.outreachHistory.length === 0)) {
    return null;
  }
  
  const lastDate = lead.lastContact ? new Date(lead.lastContact) : new Date();
  const now = new Date();
  const diffTime = Math.abs(now - lastDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Determine if lead needs follow-up based on tier rules
 * @param {Object} lead - Lead object
 * @returns {Object} { should: boolean, reason: string, daysDue: number }
 */
function shouldFollowUp(lead) {
  const FOLLOWUP_RULES = {
    HOT: { days: 1, maxAttempts: 5 },
    WARM: { days: 3, maxAttempts: 4 },
    COLD: { days: 7, maxAttempts: 3 }
  };
  
  const rules = FOLLOWUP_RULES[lead.tier] || FOLLOWUP_RULES.COLD;
  
  // Never contacted
  if (lead.status === 'new' || lead.outreachHistory.length === 0) {
    return { should: true, reason: 'never_contacted', daysDue: rules.days };
  }
  
  // Check max attempts
  if (lead.outreachHistory.length >= rules.maxAttempts) {
    return { should: false, reason: 'max_attempts_reached', daysDue: null };
  }
  
  // Check days since last contact
  const days = daysSinceLastContact(lead);
  if (days === null) {
    return { should: true, reason: 'never_contacted', daysDue: rules.days };
  }
  
  if (days >= rules.days) {
    return { should: true, reason: `overdue_${days}_days`, daysDue: days - rules.days };
  }
  
  return { should: false, reason: 'too_soon', daysDue: rules.days - days };
}

/**
 * Generate follow-up reminder for a lead
 * @param {Object} lead - Lead object
 * @param {Object} followupCheck - Result from shouldFollowUp
 * @returns {Object} Follow-up reminder object
 */
function generateReminder(lead, followupCheck) {
  const templates = {
    cold_email: 'Cold Email Template',
    linkedin_message: 'LinkedIn Message Template',
    followup: 'Follow-up Template'
  };
  
  const templateIndex = lead.outreachHistory ? lead.outreachHistory.length : 0;
  const templateKeys = ['cold_email', 'linkedin_message', 'followup'];
  const template = templateKeys[templateIndex] || 'followup';
  
  return {
    leadId: lead.id,
    company: lead.company,
    contact: lead.contact,
    email: lead.email,
    tier: lead.tier,
    priority: lead.tier === 'HOT' ? 'HIGH' : lead.tier === 'WARM' ? 'MEDIUM' : 'LOW',
    reason: followupCheck.reason,
    daysOverdue: followupCheck.daysDue,
    suggestedTemplate: template,
    templateName: templates[template] || 'Follow-up',
    createdAt: new Date().toISOString()
  };
}

/**
 * Process all leads and return follow-up reminders
 * @param {string} pipelinePath - Path to LEADS_PIPELINE.md
 * @returns {Object} Processing result with reminders and summary
 */
function processFollowups(pipelinePath = 'LEADS_PIPELINE.md') {
  const absolutePath = path.resolve(pipelinePath);
  
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Leads pipeline not found: ${absolutePath}`);
  }
  
  const leads = parseLeadsPipeline(absolutePath);
  const reminders = [];
  const stats = { total: 0, hot: 0, warm: 0, cold: 0, neverContacted: 0, overdue: 0 };
  
  for (const lead of leads) {
    const check = shouldFollowUp(lead);
    
    stats.total++;
    if (lead.tier === 'HOT') stats.hot++;
    if (lead.tier === 'WARM') stats.warm++;
    if (lead.tier === 'COLD') stats.cold++;
    
    if (check.should) {
      const reminder = generateReminder(lead, check);
      reminders.push(reminder);
      
      if (check.reason === 'never_contacted') {
        stats.neverContacted++;
      } else {
        stats.overdue++;
      }
    }
  }
  
  // Sort by priority (HOT first)
  const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  reminders.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  
  return {
    reminders,
    summary: {
      totalLeads: stats.total,
      byTier: { hot: stats.hot, warm: stats.warm, cold: stats.cold },
      needsFollowup: reminders.length,
      neverContacted: stats.neverContacted,
      overdue: stats.overdue
    },
    generatedAt: new Date().toISOString()
  };
}

/**
 * Generate console output for reminders
 * @param {Object} result - Process result
 */
function printReminders(result) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 FOLLOW-UP REMINDERS');
  console.log('='.repeat(60) + '\n');
  
  console.log(`Generated: ${result.generatedAt}`);
  console.log(`Total Leads: ${result.summary.totalLeads}`);
  console.log(`Needs Follow-up: ${result.summary.needsFollowup}`);
  console.log(`  - Never contacted: ${result.summary.neverContacted}`);
  console.log(`  - Overdue: ${result.summary.overdue}\n`);
  
  console.log('-'.repeat(60));
  
  if (result.reminders.length === 0) {
    console.log('\n✅ All caught up! No follow-ups needed.\n');
    return;
  }
  
  console.log('\n🔔 PENDING REMINDERS\n');
  
  for (const reminder of result.reminders) {
    const overdueBadge = reminder.daysOverdue > 0 ? `🔴 ${reminder.daysOverdue} days overdue` : '🟡 New lead';
    const tierBadge = reminder.tier === 'HOT' ? '🔥' : reminder.tier === 'WARM' ? '🌡️' : '❄️';
    
    console.log(`${tierBadge} ${reminder.company}`);
    console.log(`   Contact: ${reminder.contact} | ${reminder.email}`);
    console.log(`   Status: ${overdueBadge} | Priority: ${reminder.priority}`);
    console.log(`   Template: ${reminder.templateName}`);
    console.log('');
  }
  
  console.log('-'.repeat(60));
  console.log(`\nTotal: ${result.reminders.length} reminders\n`);
}

/**
 * Export reminders as JSON
 * @param {Object} result - Process result
 * @param {string} outputPath - Path to save JSON
 */
function exportReminders(result, outputPath = 'followup-reminders.json') {
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`✅ Exported to ${outputPath}`);
}

// CLI Interface
if (require.main === module) {
  const args = process.argv.slice(2);
  const command = args[0];
  const pipelinePath = args[1] || 'LEADS_PIPELINE.md';
  
  switch (command) {
    case 'reminders':
    case undefined:
      const result = processFollowups(pipelinePath);
      printReminders(result);
      break;
      
    case 'export':
      const exportResult = processFollowups(pipelinePath);
      exportReminders(exportResult, args[2] || 'followup-reminders.json');
      break;
      
    case 'stats':
      const statsResult = processFollowups(pipelinePath);
      console.log(JSON.stringify(statsResult.summary, null, 2));
      break;
      
    case 'help':
    default:
      console.log(`
Follow-up Reminder System
Reads LEADS_PIPELINE.md and generates follow-up reminders

Usage:
  node followup-reminder.js              # Show all reminders
  node followup-reminder.js export       # Export to JSON
  node followup-reminder.js stats        # Show summary only
  node followup-reminder.js help        # Show this message

Examples:
  node followup-reminder.js
  node followup-reminder.js export reminders.json
      `);
  }
}

module.exports = {
  parseLeadsPipeline,
  parseLeadSection,
  daysSinceLastContact,
  shouldFollowUp,
  generateReminder,
  processFollowups,
  printReminders,
  exportReminders
};
