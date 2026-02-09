/**
 * Revenue Follow-up Automation System
 * Automated lead follow-up reminder tracking and generation
 * 
 * Files:
 * - followup-tracker.json: Lead contact history and next follow-up dates
 * - followup-scheduler.js: Main automation script
 * - run-followups.bat: Easy execution batch file
 * 
 * Usage:
 *   node followup-scheduler.js           # Generate all pending follow-ups
 *   node followup-scheduler.js --check   # Check what's due
 *   node followup-scheduler.js --add "Lead Name" --days 7  # Schedule follow-up
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths
const TRACKER_FILE = path.join(__dirname, 'followup-tracker.json');
const OUTPUT_FILE = path.join(__dirname, '..', 'revenue-tracker.md');
const LOG_FILE = path.join(__dirname, 'followup-log.json');

// Configuration
const FOLLOWUP_INTERVALS = {
  HOT: 3,      // Follow up every 3 days
  WARM: 7,     // Follow up every 7 days
  COLD: 14     // Follow up every 14 days
};

function loadTracker() {
  if (fs.existsSync(TRACKER_FILE)) {
    return JSON.parse(fs.readFileSync(TRACKER_FILE, 'utf8'));
  }
  return { leads: [], lastRun: null };
}

function saveTracker(tracker) {
  fs.writeFileSync(TRACKER_FILE, JSON.stringify(tracker, null, 2));
}

function loadLeadPipeline() {
  const leadsFile = path.join(__dirname, '..', 'LEADS_PIPELINE.md');
  if (!fs.existsSync(leadsFile)) {
    console.log('❌ LEADS_PIPELINE.md not found');
    return [];
  }
  
  const content = fs.readFileSync(leadsFile, 'utf8');
  const leads = [];
  const lines = content.split('\n');
  let section = '';
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('## 🔥 HOT LEADS')) section = 'HOT';
    else if (trimmed.startsWith('## 🌡️ WARM LEADS')) section = 'WARM';
    else if (trimmed.startsWith('## ❄️ COLD LEADS')) section = 'COLD';
    else {
      const leadMatch = trimmed.match(/^### \d+\.\s+(.+)/);
      if (leadMatch && section) {
        const name = leadMatch[1];
        let email = '', contact = '', score = '';
        
        // Look ahead for details
        const idx = lines.indexOf(line);
        for (let i = idx + 1; i < Math.min(idx + 8, lines.length); i++) {
          const detail = lines[i].trim();
          if (!detail || detail.startsWith('##') || detail.startsWith('###')) break;
          if (detail.startsWith('- **Email:**')) email = detail.replace('- **Email:**', '').trim();
          if (detail.startsWith('- **Contact:**')) contact = detail.replace('- **Contact:**', '').trim();
          if (detail.startsWith('- **Score:**')) score = detail.replace('- **Score:**', '').trim();
        }
        
        if (email) {
          leads.push({ name, email, contact, score: parseInt(score) || 0, section });
        }
      }
    }
  }
  return leads;
}

function generateFollowUpEmail(lead, attemptNumber = 1) {
  const subject = attemptNumber === 1 
    ? `Following up - AI automation for ${lead.name}`
    : `Checking in again - ${lead.name}`;
  
  const variations = {
    1: `Hi ${lead.contact},

Following up on my previous message about automating lead follow-up at ${lead.name}.

I understand you're busy - just wanted to share that I have availability for new clients this month.

Quick context:
- Similar real estate teams save 10+ hours/week
- Setup pays for itself in ~2 months
- No ongoing software costs - just simple AI workflows

Would a 15-minute call this week work to explore if I can help?

Best,
Darrell`,
    
    2: `Hi ${lead.contact},

Not sure if my previous message got through - wanted to briefly follow up on AI automation for ${lead.name}.

Happy to share a quick case study:
📍 Real estate team in Florida saved 15 hours/week with simple follow-up automation

No pressure at all - just wanted to stay on your radar.

Best,
Darrell`,
    
    3: `Hi ${lead.contact},

Last follow-up from me on this - I know your inbox is busy.

If AI automation for ${lead.name} isn't a priority right now, no problem at all.

If it IS something you're thinking about, I'm here to help when the time is right.

Best,
Darrell`
  };
  
  return `Subject: ${subject}\n\n${variations[attemptNumber] || variations[1]}`;
}

function checkDueFollowups() {
  const tracker = loadTracker();
  const leads = loadLeadPipeline();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dueLeads = [];
  
  for (const lead of leads) {
    // Check if lead is in tracker
    const tracked = tracker.leads.find(l => l.email === lead.email);
    
    if (tracked) {
      const lastContacted = new Date(tracked.lastContacted);
      lastContacted.setHours(0, 0, 0, 0);
      
      const interval = FOLLOWUP_INTERVALS[lead.section] || FOLLOWUP_INTERVALS.WARM;
      const nextFollowUp = new Date(lastContacted);
      nextFollowUp.setDate(nextFollowUp.getDate() + interval);
      nextFollowUp.setHours(0, 0, 0, 0);
      
      if (today >= nextFollowUp) {
        dueLeads.push({ ...lead, attemptNumber: tracked.attempts + 1 });
      }
    } else {
      // New lead - first follow-up
      dueLeads.push({ ...lead, attemptNumber: 1 });
    }
  }
  
  return dueLeads;
}

function runFollowups() {
  console.log('🔄 Running Revenue Follow-up Automation...\n');
  
  const dueLeads = checkDueFollowups();
  
  if (dueLeads.length === 0) {
    console.log('✅ No follow-ups due today');
    return;
  }
  
  console.log(`🎯 ${dueLeads.length} follow-ups due:\n`);
  
  const tracker = loadTracker();
  const timestamp = new Date().toISOString();
  let logEntry = `\n## 🤖 AUTO-FOLLOW-UPS - ${timestamp.split('T')[0]}\n`;
  
  for (const lead of dueLeads) {
    const emailDraft = generateFollowUpEmail(lead, lead.attemptNumber);
    
    console.log(`📧 ${lead.name}`);
    console.log(`   Contact: ${lead.contact} | Email: ${lead.email}`);
    console.log(`   Section: ${lead.section} | Attempt: ${lead.attemptNumber}`);
    console.log(`   Draft: ✓ Generated\n`);
    
    // Update tracker
    const existing = tracker.leads.findIndex(l => l.email === lead.email);
    if (existing >= 0) {
      tracker.leads[existing].lastContacted = timestamp;
      tracker.leads[existing].attempts = lead.attemptNumber;
    } else {
      tracker.leads.push({
        name: lead.name,
        email: lead.email,
        section: lead.section,
        lastContacted: timestamp,
        attempts: lead.attemptNumber
      });
    }
    
    // Add to log entry
    logEntry += `### ${timestamp.split('T')[0]} - ${lead.name}\n`;
    logEntry += `- **Contact:** ${lead.contact}\n`;
    logEntry += `- **Email:** ${lead.email}\n`;
    logEntry += `- **Score:** ${lead.score}\n`;
    logEntry += `- **Section:** ${lead.section}\n`;
    logEntry += `- **Attempt:** ${lead.attemptNumber}\n\n`;
    logEntry += "**Follow-up Email Draft:**\n";
    logEntry += "```\n" + emailDraft + "\n```\n---\n";
  }
  
  // Save tracker
  tracker.lastRun = timestamp;
  saveTracker(tracker);
  
  // Append to revenue-tracker.md
  if (fs.existsSync(OUTPUT_FILE)) {
    const currentContent = fs.readFileSync(OUTPUT_FILE, 'utf8');
    fs.writeFileSync(OUTPUT_FILE, currentContent + logEntry);
  }
  
  console.log(`✅ ${dueLeads.length} follow-ups generated`);
  console.log(`📝 Tracker updated: followup-tracker.json`);
  console.log(`📄 Logged to: revenue-tracker.md`);
}

// CLI handling
const args = process.argv.slice(2);

if (args.includes('--check')) {
  const due = checkDueFollowups();
  console.log(`🔍 Follow-ups due: ${due.length}`);
  due.forEach(l => console.log(`  - ${l.name} (${l.section}) - Attempt ${l.attemptNumber}`));
} else if (args.includes('--add')) {
  const nameIdx = args.indexOf('--add');
  const name = args[nameIdx + 1];
  const daysIdx = args.indexOf('--days');
  const days = daysIdx >= 0 ? parseInt(args[daysIdx + 1]) : 7;
  
  const tracker = loadTracker();
  tracker.leads.push({
    name,
    email: name, // Would need to look up properly
    section: 'WARM',
    lastContacted: new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString(),
    attempts: 0
  });
  saveTracker(tracker);
  console.log(`✅ Added ${name} to follow-up tracker`);
} else {
  runFollowups();
}
