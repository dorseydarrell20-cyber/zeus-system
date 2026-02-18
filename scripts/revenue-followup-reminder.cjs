/**
 * Revenue Follow-up Reminder System
 * 
 * Tracks lead interactions and sends follow-up reminders
 * based on time since last contact.
 * 
 * Usage: node scripts/revenue-followup-reminder.js [--dry-run]
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
  leadPipelinePath: './LEADS_PIPELINE.md',
  outputPath: './FOLLOWUP_QUEUE.md',
  reminderDays: {
    first: 2,      // First follow-up after 2 days
    second: 5,     // Second follow-up after 5 days  
    final: 7       // Final follow-up after 7 days
  }
};

// Lead status tracking (in-memory for now - could be backed by JSON file)
class LeadTracker {
  constructor() {
    this.contacts = this.loadContacts();
  }

  loadContacts() {
    // Default contacts from pipeline - in production this would read from a database
    return [
      { id: 'autostudio-5', company: 'automationStudio5', email: 'contact@automationstudio5.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'autocloud-21', company: 'automationCloud21', email: 'contact@automationcloud21.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'autoinc-17', company: 'automationInc17', email: 'contact@automationinc17.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'automationlabs-4', company: 'automationLabs4', email: 'contact@automationlabs4.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'automationstack-13', company: 'automationStack13', email: 'contact@automationstack13.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'automationco-22', company: 'automationCo22', email: 'contact@automationco22.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'automationsmart-23', company: 'automationSmart23', email: 'contact@automationsmart23.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'automationpro-3', company: 'automationPro3', email: 'contact@automationpro3.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'autocloud-20', company: 'automationCloud20', email: 'contact@automationcloud20.com', lastContact: null, status: 'new', followups: 0 },
      { id: 'automationdigital-15', company: 'automationDigital15', email: 'contact@automationdigital15.com', lastContact: null, status: 'new', followups: 0 },
    ];
  }

  getContactById(id) {
    return this.contacts.find(c => c.id === id);
  }

  markContacted(id, date = new Date()) {
    const contact = this.getContactById(id);
    if (contact) {
      contact.lastContact = date;
      contact.status = 'contacted';
    }
  }

  getFollowupsDue() {
    const now = new Date();
    return this.contacts.filter(contact => {
      if (!contact.lastContact || contact.status === 'replied' || contact.status === 'closed') {
        return false;
      }

      const daysSinceContact = Math.floor((now - new Date(contact.lastContact)) / (1000 * 60 * 60 * 24));
      
      // Determine if follow-up is due
      if (contact.followups === 0 && daysSinceContact >= CONFIG.reminderDays.first) {
        return true;
      }
      if (contact.followups === 1 && daysSinceContact >= CONFIG.reminderDays.second) {
        return true;
      }
      if (contact.followups >= 2 && daysSinceContact >= CONFIG.reminderDays.final) {
        return true;
      }
      
      return false;
    });
  }

  incrementFollowup(id) {
    const contact = this.getContactById(id);
    if (contact) {
      contact.followups++;
    }
  }
}

// Generate follow-up queue markdown
function generateFollowupQueue(contacts) {
  const now = new Date().toISOString();
  
  let md = `# 📬 FOLLOW-UP QUEUE

**Generated:** ${now}
**Total Due:** ${contacts.length}

---

## 🎯 Follow-ups Due Now

| Priority | Company | Email | Days Since Contact | Follow-up # | Action |
|----------|---------|-------|---------------------|-------------|--------|
`;

  if (contacts.length === 0) {
    md += `| - | No follow-ups due | - | - | - | ✅ All caught up |`;
  } else {
    contacts.forEach((contact, idx) => {
      const days = contact.lastContact 
        ? Math.floor((new Date() - new Date(contact.lastContact)) / (1000 * 60 * 60 * 24))
        : 0;
      const priority = contact.followups === 0 ? '🔴' : contact.followups === 1 ? '🟡' : '🟢';
      
      md += `| ${priority} | ${contact.company} | ${contact.email} | ${days} | ${contact.followups + 1} | [Send Follow-up](./LEADS_PIPELINE.md#${contact.company.toLowerCase()}) |\n`;
    });
  }

  md += `\n---\n\n## 📝 Follow-up Templates\n\n`;
  md += `### First Follow-up (Day 2-4)\n\n`;
  md += `\`\`\`\nHi {{name}},

Following up on my earlier message about automating your workflow.

I wanted to share a quick win from a recent client: they saved 12 hours/week with a simple AI setup.

Happy to hop on a 15-min call to explore if there's fit.

Best,
Darrell
\`\`\`\n\n`;

  md += `### Second Follow-up (Day 5-6)\n\n`;
  md += `\`\`\`\nHi {{name}},

One last check-in. I completely understand if now isn't the right time.

If you ever want to chat about automation possibilities, I'm here.

Cheers,
Darrell
\`\`\`\n\n`;

  md += `### Final Follow-up (Day 7+)\n\n`;
  md += `\`\`\`\nHi {{name}},

I'll respect your inbox after this one.

If you ever need help with AI automation in the future, feel free to reach out.

Best,
Darrell
\`\`\`\n\n`;

  md += `---\n\n*Generated by revenue-followup-reminder.js*\n`;

  return md;
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  console.log(`🚀 Revenue Follow-up System`);
  console.log(`   Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
  console.log('');

  const tracker = new LeadTracker();
  const dueFollowups = tracker.getFollowupsDue();

  console.log(`📋 Follow-ups due: ${dueFollowups.length}`);
  
  // Generate queue
  const queue = generateFollowupQueue(dueFollowups);
  
  if (!dryRun) {
    fs.writeFileSync(CONFIG.outputPath, queue);
    console.log(`✅ Queue written to: ${CONFIG.outputPath}`);
  } else {
    console.log(`📝 Queue preview:`);
    console.log(queue);
  }

  // Summary
  console.log('');
  console.log('📊 Summary:');
  console.log(`   - Contacts tracked: ${tracker.contacts.length}`);
  console.log(`   - Follow-ups due: ${dueFollowups.length}`);
  console.log(`   - Next check: Run daily`);

  return {
    contactsTracked: tracker.contacts.length,
    followupsDue: dueFollowups.length,
    dryRun
  };
}

module.exports = { LeadTracker, generateFollowupQueue, CONFIG };

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}
