/**
 * Notion MCP Server Unit Tests (ESM)
 */

import { createTask, listTasks, validateTaskRequest, PRIORITY_MAP, CONFIG } from './notion_mcp_server.js';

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

console.log('\n🧪 Running Notion MCP Server Tests\n');

test('validateTaskRequest accepts valid request', () => {
  const result = validateTaskRequest({ title: 'Test Task', priority: 'high' });
  assertEqual(result.valid, true, 'Should be valid');
});

test('validateTaskRequest rejects missing title', () => {
  const result = validateTaskRequest({ priority: 'high' });
  assertEqual(result.valid, false, 'Should be invalid');
  assert(result.errors.includes('title is required'), 'Should have title error');
});

test('validateTaskRequest rejects invalid priority', () => {
  const result = validateTaskRequest({ title: 'Test Task', priority: 'invalid' });
  assertEqual(result.valid, false, 'Should be invalid');
});

test('PRIORITY_MAP has all priorities', () => {
  assert(PRIORITY_MAP.urgent, 'Urgent should exist');
  assert(PRIORITY_MAP.high, 'High should exist');
  assert(PRIORITY_MAP.medium, 'Medium should exist');
  assert(PRIORITY_MAP.low, 'Low should exist');
});

test('PRIORITY_MAP.urgent has correct color', () => {
  assertEqual(PRIORITY_MAP.urgent.color, 'red', 'Urgent should be red');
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
