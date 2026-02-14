/**
 * Notion MCP Server Unit Tests
 */

const assert = require('assert');
const { 
  createTask, 
  listTasks, 
  validateTaskRequest, 
  PRIORITY_MAP,
  CONFIG
} = require('./notion_mcp_server.js');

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

function assertDeepEqual(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

console.log('\n🧪 Running Notion MCP Server Tests\n');

// Test validateTaskRequest
test('validateTaskRequest accepts valid request', () => {
  const result = validateTaskRequest({
    title: 'Test Task',
    priority: 'high'
  });
  assertEqual(result.valid, true, 'Should be valid');
});

test('validateTaskRequest rejects missing title', () => {
  const result = validateTaskRequest({
    priority: 'high'
  });
  assertEqual(result.valid, false, 'Should be invalid');
  assert(result.errors.includes('title is required'), 'Should have title error');
});

test('validateTaskRequest rejects invalid priority', () => {
  const result = validateTaskRequest({
    title: 'Test Task',
    priority: 'invalid'
  });
  assertEqual(result.valid, false, 'Should be invalid');
  assert(result.errors.some(e => e.includes('priority')), 'Should have priority error');
});

test('validateTaskRequest rejects non-string title', () => {
  const result = validateTaskRequest({
    title: 123,
    priority: 'high'
  });
  assertEqual(result.valid, false, 'Should be invalid');
});

// Test PRIORITY_MAP
test('PRIORITY_MAP has all priorities', () => {
  assert(PRIORITY_MAP.urgent, 'Urgent should exist');
  assert(PRIORITY_MAP.high, 'High should exist');
  assert(PRIORITY_MAP.medium, 'Medium should exist');
  assert(PRIORITY_MAP.low, 'Low should exist');
});

test('PRIORITY_MAP.urgent has correct color', () => {
  assertEqual(PRIORITY_MAP.urgent.color, 'red', 'Urgent should be red');
});

test('PRIORITY_MAP.low has correct color', () => {
  assertEqual(PRIORITY_MAP.low.color, 'blue', 'Low should be blue');
});

// Test createTask with dry run
test('createTask returns success in dry-run mode', async () => {
  const originalDryRun = CONFIG.DRY_RUN;
  CONFIG.DRY_RUN = true;
  
  const result = await createTask({
    title: 'Dry Run Test Task',
    priority: 'medium'
  });
  
  CONFIG.DRY_RUN = originalDryRun;
  
  assertEqual(result.success, true, 'Should succeed');
  assert(result.dry_run, 'Should be dry run');
  assertEqual(result.task.title, 'Dry Run Test Task', 'Task title should match');
});

// Test createTask validation errors propagate
test('createTask returns error for invalid request', async () => {
  const result = await createTask({
    title: '',
    priority: 'urgent'
  });
  
  assertEqual(result.success, false, 'Should fail');
  assert(result.error, 'Should have error message');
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
