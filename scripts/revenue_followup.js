/**
 * Revenue Follow-up Reminder System
 * Checks LEADS_PIPELINE.md for stalled leads and generates follow-up reminders
 * 
 * Usage: node scripts/revenue_followup.js
 * Output: Console summary + appends to revenue-tracker.md
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const LEADS_FILE = path.join(__dirname, '..', 'LEADS_PIPELINE.md');
const OUTPUT_FILE = path.join(__dirname, '..', 'revenue-tracker.md');
const STALL_THRESHOLD_DAYS = 7;

function parseLeadsFile(content) {
  const leads = [];
  const lines = content.split('\n');
  
  let currentSection = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Detect sections
    if (line.startsWith('## 🔥 HOT LEADS') || line.startsWith('## 🌡️ WARM LEADS')) {
      currentSection = line.includes('HOT') ? 'HOT' : 'WARM';
      continue;
    }
    
    // Parse lead entries (### number. Name)
    const leadMatch = line.match(/^### \d+\.\s+(.+)/);
    if (leadMatch && currentSection) {
      const name = leadMatch[1].trim();
      
      // Extract details from following lines
      let email = '', contact = '', source = '', score = '';
      
      for (let j = i + 1; j < lines.length && j < i + 10; j++) {
        const detailLine = lines[j].trim();
        if (!detailLine || detailLine.startsWith('##') || detailLine.startsWith('###')) break;
        
        if (detailLine.startsWith('- **Email:**')) {
          email = detailLine.replace('- **Email:**', '').trim();
        } else if (detailLine.startsWith('- **Contact:**')) {
          contact = detailLine.replace('- **Contact:**', '').trim();
        } else if (detailLine.startsWith('- **Source:**')) {
          source = detailLine.replace('- **Source:**', '').trim();
        } else if (detailLine.startsWith('- **Score:**')) {
          score = detailLine.replace('- **Score:**', '').trim();
        }
      }
      
      if (name && email) {
        leads.push({
          name,
          email,
          contact,
          source,
          score: parseInt(score) || 0,
          section: currentSection,
          lastContacted: null // Would need to track this in a separate data store
        });
      }
    }
  }
  
  return leads;
}

function generateFollowUpEmail(lead) {
  const templates = {
    HOT: `Subject: Following up - AI automation for ${lead.name}

Hi ${lead.contact},

Following up on my previous message about automating lead follow-up at ${lead.name}.

I understand you're busy - just wanted to share that I have availability for new clients this month.

Quick context:
- Similar real estate teams save 10+ hours/week
- Setup pays for itself in ~2 months
- No ongoing software costs - just simple AI workflows

Would a 15-minute call this week work to explore if I can help?

Best,
Darrell`,
    
    WARM: `Subject: Still thinking about automation for ${lead.name}

Hi ${lead.contact},

Not sure if you saw my earlier message about AI automation for real estate teams.

Happy to share some quick examples of what's possible:
- Automated lead follow-up (never miss a lead)
- Appointment reminders
- Listing update notifications

No pressure - just wanted to stay on your radar.

Interested in learning more?

Best,
Darrell`
  };
  
  return templates[lead.section] || templates.WARM;
}

function appendToTracker(lead, emailDraft) {
  const timestamp = new Date().toISOString().split('T')[0];
  const entry = `
### ${timestamp} - Follow-up: ${lead.name}
- **Contact:** ${lead.contact}
- **Email:** ${lead.email}
- **Score:** ${lead.score}
- **Section:** ${lead.section}

**Follow-up Email Draft:**
${emailDraft}
---
`;
  
  return entry;
}

function main() {
  console.log('🔄 Running Revenue Follow-up Reminder System...\n');
  
  // Read leads pipeline
  if (!fs.existsSync(LEADS_FILE)) {
    console.log('❌ LEADS_PIPELINE.md not found. Run revenue-autopilot.js first.');
    process.exit(1);
  }
  
  const leadsContent = fs.readFileSync(LEADS_FILE, 'utf8');
  const leads = parseLeadsFile(leadsContent);
  
  console.log(`📊 Parsed ${leads.length} leads from pipeline`);
  
  // For now, identify HOT leads that need follow-up
  // In a full implementation, we'd track last contacted date
  const stalledLeads = leads.filter(l => l.section === 'HOT').slice(0, 5);
  
  console.log(`🎯 ${stalledLeads.length} HOT leads flagged for follow-up\n`);
  
  // Generate follow-up reminders
  const results = stalledLeads.map(lead => {
    const emailDraft = generateFollowUpEmail(lead);
    
    console.log(`📧 ${lead.name} (${lead.email})`);
    console.log(`   Score: ${lead.score} | Source: ${lead.source}`);
    console.log(`   Draft generated ✓\n`);
    
    return { lead, emailDraft };
  });
  
  // Log action (append to tracker)
  let trackerContent = '';
  if (fs.existsSync(OUTPUT_FILE)) {
    trackerContent = fs.readFileSync(OUTPUT_FILE, 'utf8');
  }
  
  let logEntry = `\n## 🤖 AUTO-GENERATED FOLLOW-UPS - ${new Date().toISOString().split('T')[0]}\n`;
  results.forEach(({ lead, emailDraft }) => {
    logEntry += appendToTracker(lead, emailDraft);
  });
  
  fs.writeFileSync(OUTPUT_FILE, trackerContent + logEntry);
  console.log('📝 Follow-ups logged to revenue-tracker.md');
  
  console.log('\n✅ Follow-up reminder system complete');
  console.log('Next action: Review generated drafts and send emails');
}

main();
