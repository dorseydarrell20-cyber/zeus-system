/**
 * Follow-up Reminder Logic
 * Status-based and days-since-last-contact follow-up automation
 */

const FOLLOWUP_RULES = {
  HOT: {
    days_to_followup: 1,
    max_outreach_attempts: 5,
    templates: ['cold_email', 'linkedin_message', 'followup']
  },
  WARM: {
    days_to_followup: 3,
    max_outreach_attempts: 4,
    templates: ['cold_email', 'followup']
  },
  COLD: {
    days_to_followup: 7,
    max_outreach_attempts: 3,
    templates: ['cold_email']
  }
};

const STATUS_FLOW = {
  new: 'contacted',
  contacted: 'responded',
  responded: 'qualified',
  qualified: 'proposal',
  proposal: 'negotiation',
  negotiation: 'closed_won'
};

/**
 * Calculate lead tier based on score
 */
function getLeadTier(score) {
  if (score >= 80) return 'HOT';
  if (score >= 70) return 'WARM';
  return 'COLD';
}

/**
 * Check if follow-up is due for a lead
 */
function isFollowupDue(lead) {
  if (!lead.followup_due) {
    // New leads need first contact
    return lead.status === 'new';
  }
  
  const now = new Date();
  const dueDate = new Date(lead.followup_due);
  return now >= dueDate;
}

/**
 * Get next follow-up template to use
 */
function getNextTemplate(lead) {
  const tier = getLeadTier(lead.score);
  const rules = FOLLOWUP_RULES[tier];
  
  if (!lead.outreach_history) {
    return rules.templates[0];
  }
  
  const attempts = lead.outreach_history.length;
  if (attempts >= rules.templates.length) {
    return null; // No more templates
  }
  
  return rules.templates[attempts];
}

/**
 * Calculate days since last contact
 */
function daysSinceLastContact(lead) {
  if (!lead.outreach_history || lead.outreach_history.length === 0) {
    return null;
  }
  
  const lastContact = lead.outreach_history[lead.outreach_history.length - 1].date;
  const lastDate = new Date(lastContact);
  const now = new Date();
  const diffTime = Math.abs(now - lastDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Determine if lead should be followed up based on rules
 */
function shouldFollowup(lead) {
  const tier = getLeadTier(lead.score);
  const rules = FOLLOWUP_RULES[tier];
  
  // Check max attempts
  if (lead.outreach_history && lead.outreach_history.length >= rules.max_outreach_attempts) {
    return { should: false, reason: 'max_attempts_reached' };
  }
  
  // Check if responded
  if (lead.status === 'responded' || lead.status === 'qualified') {
    return { should: true, reason: 'status_indicates_interest' };
  }
  
  // Check days since last contact
  const days = daysSinceLastContact(lead);
  if (days === null) {
    return { should: true, reason: 'never_contacted' };
  }
  
  if (days >= rules.days_to_followup) {
    return { should: true, reason: `days_since_contact_${days}` };
  }
  
  return { should: false, reason: 'too_soon' };
}

/**
 * Generate follow-up task for a lead
 */
function generateFollowupTask(lead) {
  const check = shouldFollowup(lead);
  
  if (!check.should) {
    return null;
  }
  
  const tier = getLeadTier(lead.score);
  const template = getNextTemplate(lead);
  const dueInDays = FOLLOWUP_RULES[tier].days_to_followup;
  
  return {
    lead_id: lead.id,
    company: lead.company,
    contact: lead.contact,
    email: lead.email,
    tier,
    template,
    reason: check.reason,
    priority: tier === 'HOT' ? 'high' : tier === 'WARM' ? 'medium' : 'low',
    due_in_days: dueInDays,
    created_at: new Date().toISOString()
  };
}

/**
 * Process all leads and return follow-up tasks
 */
function processFollowups(leads) {
  const tasks = [];
  
  for (const lead of leads) {
    const task = generateFollowupTask(lead);
    if (task) {
      tasks.push(task);
    }
  }
  
  // Sort by priority (HOT first)
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  tasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  
  return {
    tasks,
    summary: {
      total: tasks.length,
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      low: tasks.filter(t => t.priority === 'low').length
    }
  };
}

export {
  getLeadTier,
  isFollowupDue,
  getNextTemplate,
  daysSinceLastContact,
  shouldFollowup,
  generateFollowupTask,
  processFollowups,
  FOLLOWUP_RULES
};
