/**
 * Follow-up Reminder System - Test Suite
 */

const fs = require('fs');
const path = require('path');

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

function assertGreaterThan(actual, min, message) {
  if (actual <= min) {
    throw new Error(`${message}: expected > ${min}, got ${actual}`);
  }
}

// Import the module
const reminder = require('./followup-reminder.cjs');

console.log('\n🧪 Running Follow-up Reminder Tests\n');

// Test: parseLeadsPipeline reads from file
test('parseLeadsPipeline reads LEADS_PIPELINE.md', () => {
  const leads = reminder.parseLeadsPipeline('LEADS_PIPELINE.md');
  assertTrue(Array.isArray(leads), 'Should return array');
  assertGreaterThan(leads.length, 0, 'Should have leads');
});

// Test: daysSinceLastContact calculation
test('daysSinceLastContact returns null for never contacted', () => {
  const lead = { status: 'new', outreachHistory: [] };
  const days = reminder.daysSinceLastContact(lead);
  assertEqual(days, null, 'Should be null for never contacted');
});

// Test: shouldFollowUp for new lead
test('shouldFollowUp returns true for new HOT lead', () => {
  const lead = { tier: 'HOT', status: 'new', outreachHistory: [] };
  const result = reminder.shouldFollowUp(lead);
  assertTrue(result.should, 'Should follow up new lead');
  assertEqual(result.reason, 'never_contacted', 'Reason should be never_contacted');
});

// Test: shouldFollowUp respects tier rules
test('shouldFollowUp respects HOT tier (1 day)', () => {
  const lead = { tier: 'HOT', status: 'new', outreachHistory: [1, 2] };
  const result = reminder.shouldFollowUp(lead);
  assertTrue(result.should, 'Should follow up');
  assertEqual(result.daysDue, 1, 'HOT should be due in 1 day');
});

test('shouldFollowUp respects WARM tier (3 days)', () => {
  const lead = { tier: 'WARM', status: 'new', outreachHistory: [] };
  const result = reminder.shouldFollowUp(lead);
  assertEqual(result.daysDue, 3, 'WARM should be due in 3 days');
});

test('shouldFollowUp respects COLD tier (7 days)', () => {
  const lead = { tier: 'COLD', status: 'new', outreachHistory: [] };
  const result = reminder.shouldFollowUp(lead);
  assertEqual(result.daysDue, 7, 'COLD should be due in 7 days');
});

// Test: generateReminder structure
test('generateReminder creates valid reminder object', () => {
  const lead = {
    id: 'lead-test',
    company: 'Test Co',
    contact: 'CEO',
    email: 'ceo@test.com',
    tier: 'HOT',
    status: 'new',
    outreachHistory: []
  };
  const check = { should: true, reason: 'never_contacted', daysDue: 1 };
  const reminder_obj = reminder.generateReminder(lead, check);
  
  assertEqual(reminder_obj.leadId, 'lead-test', 'Should have correct leadId');
  assertEqual(reminder_obj.company, 'Test Co', 'Should have correct company');
  assertEqual(reminder_obj.tier, 'HOT', 'Should have correct tier');
  assertEqual(reminder_obj.priority, 'HIGH', 'HOT should be HIGH priority');
  assertEqual(reminder_obj.suggestedTemplate, 'cold_email', 'First template should be cold_email');
});

// Test: processFollowups returns summary
test('processFollowups returns result with summary', () => {
  const result = reminder.processFollowups('LEADS_PIPELINE.md');
  
  assertTrue(Array.isArray(result.reminders), 'Should have reminders array');
  assertTrue(typeof result.summary === 'object', 'Should have summary object');
  assertTrue(typeof result.summary.totalLeads === 'number', 'Summary should have totalLeads');
  assertTrue(typeof result.summary.needsFollowup === 'number', 'Summary should have needsFollowup');
});

// Test: processFollowups identifies all leads
test('processFollowups finds all HOT and WARM leads', () => {
  const result = reminder.processFollowups('LEADS_PIPELINE.md');
  
  assertGreaterThan(result.summary.totalLeads, 10, 'Should find 10+ leads');
  assertGreaterThan(result.summary.byTier.hot, 0, 'Should have HOT leads');
  assertGreaterThan(result.summary.needsFollowup, 0, 'Should need follow-ups');
});

// Test: priority ordering
test('Reminders are sorted by priority (HOT first)', () => {
  const result = reminder.processFollowups('LEADS_PIPELINE.md');
  
  if (result.reminders.length > 1) {
    for (let i = 0; i < result.reminders.length - 1; i++) {
      const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      const currentOrder = priorityOrder[result.reminders[i].priority];
      const nextOrder = priorityOrder[result.reminders[i + 1].priority];
      assertTrue(currentOrder <= nextOrder, 'Reminders should be sorted by priority');
    }
  }
});

// Test: printReminders doesn't throw
test('printReminders executes without error', () => {
  const result = reminder.processFollowups('LEADS_PIPELINE.md');
  // Just verify it doesn't throw
  reminder.printReminders(result);
  assertTrue(true, 'printReminders executed');
});

// Test: exportReminders creates file
test('exportReminders creates JSON file', () => {
  const result = reminder.processFollowups('LEADS_PIPELINE.md');
  const testPath = 'test-output.json';
  
  reminder.exportReminders(result, testPath);
  
  assertTrue(fs.existsSync(testPath), 'Should create export file');
  
  // Clean up
  if (fs.existsSync(testPath)) {
    fs.unlinkSync(testPath);
  }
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
