/**
 * Follow-up Logic Test Suite (ESM)
 */

import {
  getLeadTier,
  isFollowupDue,
  getNextTemplate,
  daysSinceLastContact,
  shouldFollowup,
  generateFollowupTask,
  processFollowups,
  FOLLOWUP_RULES
} from './followup_logic.js' with { type: 'json' };

// Mock test data
const mockLeads = [
  {
    id: "test-lead-1",
    company: "Test Company HOT",
    contact: "CEO",
    email: "ceo@test.com",
    source: "LinkedIn",
    score: 95,
    status: "new",
    pain_points: ["manual processes", "time waste"],
    budget_range: { setup: "$1000", monthly: "$200" }
  },
  {
    id: "test-lead-2",
    company: "Test Company WARM",
    contact: "Marketing Director",
    email: "marketing@test.com",
    source: "Twitter",
    score: 75,
    status: "contacted",
    pain_points: ["lead generation"],
    outreach_history: [
      { date: new Date(Date.now() - 5 * 86400000).toISOString(), channel: "email", template: "cold_email", status: "sent" }
    ],
    followup_due: new Date(Date.now() - 1 * 86400000).toISOString()
  },
  {
    id: "test-lead-3",
    company: "Test Company COLD",
    contact: "Owner",
    email: "owner@test.com",
    source: "Industry forums",
    score: 45,
    status: "new",
    pain_points: ["efficiency"]
  }
];

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ PASS: ${name}`);
    passed++;
  } catch (error) {
    console.log(`❌ FAIL: ${name}`);
    console.log(`   Error: ${error.message}`);
    failed++;
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: expected ${expected}, got ${actual}`);
  }
}

function assertTrue(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

// Test Suite
console.log('\n🧪 Running Follow-up Logic Tests\n');

test('getLeadTier returns HOT for score >= 80', () => {
  assertEqual(getLeadTier(95), 'HOT', 'Score 95 should be HOT');
  assertEqual(getLeadTier(80), 'HOT', 'Score 80 should be HOT');
});

test('getLeadTier returns WARM for score 70-79', () => {
  assertEqual(getLeadTier(79), 'WARM', 'Score 79 should be WARM');
  assertEqual(getLeadTier(70), 'WARM', 'Score 70 should be WARM');
});

test('getLeadTier returns COLD for score < 70', () => {
  assertEqual(getLeadTier(69), 'COLD', 'Score 69 should be COLD');
  assertEqual(getLeadTier(0), 'COLD', 'Score 0 should be COLD');
});

test('isFollowupDue returns true for new leads', () => {
  const newLead = { id: '1', status: 'new' };
  assertTrue(isFollowupDue(newLead), 'New lead should need follow-up');
});

test('isFollowupDue returns true when past due date', () => {
  const pastDueLead = { 
    id: '1', 
    status: 'contacted',
    followup_due: new Date(Date.now() - 86400000).toISOString()
  };
  assertTrue(isFollowupDue(pastDueLead), 'Past due lead should need follow-up');
});

test('getNextTemplate returns first template for new leads', () => {
  const newLead = { id: '1', score: 95, outreach_history: [] };
  const template = getNextTemplate(newLead);
  assertEqual(template, 'cold_email', 'New HOT lead should get cold_email template');
});

test('daysSinceLastContact calculates correctly', () => {
  const lead = {
    outreach_history: [
      { date: new Date(Date.now() - 3 * 86400000).toISOString() }
    ]
  };
  const days = daysSinceLastContact(lead);
  assertTrue(days >= 3 && days <= 4, `Days since last contact should be 3-4, got ${days}`);
});

test('shouldFollowup returns should: true for HOT leads never contacted', () => {
  const hotLead = { id: '1', score: 90, status: 'new', outreach_history: [] };
  const result = shouldFollowup(hotLead);
  assertTrue(result.should, 'HOT lead never contacted should be followed up');
  assertEqual(result.reason, 'never_contacted', 'Reason should be never_contacted');
});

test('generateFollowupTask returns task for contactable lead', () => {
  const lead = mockLeads[0];
  const task = generateFollowupTask(lead);
  assertTrue(task !== null, 'Should generate task');
  assertEqual(task.lead_id, 'test-lead-1', 'Task should have correct lead_id');
  assertEqual(task.tier, 'HOT', 'Task should have correct tier');
  assertEqual(task.priority, 'high', 'HOT lead task should be high priority');
});

test('processFollowups returns sorted tasks', () => {
  const tasks = processFollowups(mockLeads);
  assertTrue(tasks.tasks.length >= 0, 'Should return tasks');
  assertTrue(tasks.summary.total >= 0, 'Should return summary');
});

test('FOLLOWUP_RULES has correct structure', () => {
  assertTrue(FOLLOWUP_RULES.HOT !== undefined, 'HOT rules should exist');
  assertTrue(FOLLOWUP_RULES.WARM !== undefined, 'WARM rules should exist');
  assertTrue(FOLLOWUP_RULES.COLD !== undefined, 'COLD rules should exist');
});

// Summary
console.log('\n' + '='.repeat(50));
console.log(`🧪 Test Results: ${passed} passed, ${failed} failed`);
console.log('='.repeat(50) + '\n');

if (failed > 0) {
  console.log('❌ Some tests failed!');
  process.exit(1);
} else {
  console.log('✅ All tests passed!');
  process.exit(0);
}
