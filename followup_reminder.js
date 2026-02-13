/**
 * Revenue Follow-up Reminder System
 * Tracks leads and triggers reminders when follow-ups are due
 */

const fs = require('fs');
const path = require('path');

class FollowUpReminder {
  constructor(leadsFile = 'revenue_leads.json') {
    this.leadsFile = path.resolve(__dirname, leadsFile);
    this.leads = this.loadLeads();
  }

  /**
   * Load leads from JSON file
   */
  loadLeads() {
    try {
      if (fs.existsSync(this.leadsFile)) {
        const data = fs.readFileSync(this.leadsFile, 'utf8');
        const parsed = JSON.parse(data);
        return parsed.leads || [];
      }
    } catch (error) {
      console.error(`Error loading leads: ${error.message}`);
    }
    return [];
  }

  /**
   * Save leads to JSON file
   */
  saveLeads() {
    try {
      const data = {
        version: "1.0.0",
        leads: this.leads
      };
      fs.writeFileSync(this.leadsFile, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error(`Error saving leads: ${error.message}`);
      return false;
    }
  }

  /**
   * Add a new lead
   */
  addLead(lead) {
    const newLead = {
      id: `lead-${Date.now()}`,
      status: 'new',
      priority: 'medium',
      source: 'other',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      followUps: [],
      notes: [],
      ...lead
    };
    this.leads.push(newLead);
    this.saveLeads();
    return newLead;
  }

  /**
   * Schedule a follow-up for a lead
   */
  scheduleFollowUp(leadId, followUp) {
    const lead = this.leads.find(l => l.id === leadId);
    if (!lead) {
      throw new Error(`Lead not found: ${leadId}`);
    }

    const newFollowUp = {
      id: `fu-${Date.now()}`,
      status: 'pending',
      completedAt: null,
      ...followUp
    };

    lead.followUps.push(newFollowUp);
    lead.updatedAt = new Date().toISOString();
    this.saveLeads();

    return newFollowUp;
  }

  /**
   * Get pending follow-ups due now or overdue
   */
  getPendingFollowUps() {
    const now = new Date();
    const pending = [];

    for (const lead of this.leads) {
      for (const followUp of lead.followUps) {
        if (followUp.status === 'pending') {
          const dueDate = new Date(followUp.dueAt);
          const isOverdue = dueDate < now;
          const isDueSoon = dueDate <= new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours

          if (isOverdue || isDueSoon) {
            pending.push({
              lead,
              followUp,
              isOverdue,
              isDueSoon,
              daysOverdue: isOverdue ? Math.floor((now - dueDate) / (1000 * 60 * 60 * 24)) : 0
            });
          }
        }
      }
    }

    // Sort by priority and due date
    pending.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.lead.priority] !== priorityOrder[b.lead.priority]) {
        return priorityOrder[a.lead.priority] - priorityOrder[b.lead.priority];
      }
      return new Date(a.followUp.dueAt) - new Date(b.followUp.dueAt);
    });

    return pending;
  }

  /**
   * Complete a follow-up
   */
  completeFollowUp(leadId, followUpId, notes = '') {
    const lead = this.leads.find(l => l.id === leadId);
    if (!lead) {
      throw new Error(`Lead not found: ${leadId}`);
    }

    const followUp = lead.followUps.find(f => f.id === followUpId);
    if (!followUp) {
      throw new Error(`Follow-up not found: ${followUpId}`);
    }

    followUp.status = 'completed';
    followUp.completedAt = new Date().toISOString();
    if (notes) {
      followUp.notes = notes;
    }
    lead.updatedAt = new Date().toISOString();
    this.saveLeads();

    return followUp;
  }

  /**
   * Get all leads summary
   */
  getSummary() {
    const statusCounts = {};
    const sourceCounts = {};

    for (const lead of this.leads) {
      statusCounts[lead.status] = (statusCounts[lead.status] || 0) + 1;
      sourceCounts[lead.source] = (sourceCounts[lead.source] || 0) + 1;
    }

    const pendingFollowUps = this.getPendingFollowUps();
    const overdueCount = pendingFollowUps.filter(p => p.isOverdue).length;
    const dueSoonCount = pendingFollowUps.filter(p => p.isDueSoon && !p.isOverdue).length;

    return {
      totalLeads: this.leads.length,
      statusBreakdown: statusCounts,
      sourceBreakdown: sourceCounts,
      pendingFollowUps: pendingFollowUps.length,
      overdueCount,
      dueSoonCount
    };
  }

  /**
   * Console output for pending follow-ups
   */
  printPendingFollowUps() {
    const pending = this.getPendingFollowUps();
    
    console.log('\n📊 PENDING FOLLOW-UPS\n');
    console.log(`${'='.repeat(60)}\n`);

    if (pending.length === 0) {
      console.log('✅ No pending follow-ups!\n');
      return;
    }

    for (const { lead, followUp, isOverdue, daysOverdue } of pending) {
      const dueDate = new Date(followUp.dueAt).toLocaleDateString();
      const status = isOverdue ? `🔴 OVERDUE (${daysOverdue} days)` : '🟡 Due soon';
      
      console.log(`Lead: ${lead.name}`);
      console.log(`  Status: ${lead.status} | Priority: ${lead.priority}`);
      console.log(`  Action: ${followUp.type}`);
      console.log(`  Due: ${dueDate} [${status}]`);
      console.log('');
    }

    const summary = this.getSummary();
    console.log(`\nTotal: ${pending.length} pending | ${summary.overdueCount} overdue | ${summary.dueSoonCount} due soon\n`);
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2);
  const command = args[0];

  const reminder = new FollowUpReminder();

  switch (command) {
    case 'pending':
      reminder.printPendingFollowUps();
      break;
    case 'summary':
      console.log('\n📊 LEADS SUMMARY\n');
      console.log(JSON.stringify(reminder.getSummary(), null, 2));
      break;
    case 'add':
      // Example: node followup_reminder.js add '{"name":"Test Co","email":"test@test.com"}'
      const leadData = JSON.parse(args[1] || '{}');
      const newLead = reminder.addLead(leadData);
      console.log(`✅ Added lead: ${newLead.id}`);
      break;
    default:
      console.log(`
Revenue Follow-up Reminder CLI

Usage:
  node followup_reminder.js pending   - Show pending follow-ups
  node followup_reminder.js summary    - Show leads summary
  node followup_reminder.js add '<json>' - Add a new lead

Examples:
  node followup_reminder.js pending
  node followup_reminder.js add '{"name":"Acme Corp","email":"contact@acme.com","priority":"high"}'
`);
  }
}

module.exports = FollowUpReminder;
