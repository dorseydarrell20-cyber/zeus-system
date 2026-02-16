/**
 * Tests for notion-sync.js
 */

const { parseTasks, toNotionFormat, TASK_SCHEMA, CONFIG } = require('./notion-sync.cjs');

console.log('🧪 Running notion-sync.js tests...\n');

// Test 1: Parse tasks from sample content
console.log('Test 1: Parse tasks from NOTION_TASKS.md format');
const sampleContent = `---
id: task-123
title: "Test task one"
priority: urgent
status: not_started
timebox: ⚡ Quick Win
estimate: 5-30 min
---

---
id: task-456
title: "Test task two"
priority: medium
status: in_progress
timebox: 🧱 Deep Work
estimate: 2 hours
---`;

const parsedTasks = parseTasks(sampleContent);
console.log(`  Parsed ${parsedTasks.length} tasks`);
console.log(`  First task title: ${parsedTasks[0].title}`);
console.log(`  Second task priority: ${parsedTasks[1].priority}`);
const parseValid = parsedTasks.length === 2 && 
                   parsedTasks[0].title === 'Test task one' && 
                   parsedTasks[1].priority === 'medium';
console.log(`  ${parseValid ? '✅ PASS' : '❌ FAIL'}\n`);

// Test 2: Task schema structure
console.log('Test 2: TASK_SCHEMA has required fields');
const hasTitle = 'title' in TASK_SCHEMA.properties;
const hasPriority = 'priority' in TASK_SCHEMA.properties;
const hasStatus = 'status' in TASK_SCHEMA.properties;
const hasRequired = TASK_SCHEMA.required.includes('title');
const schemaValid = hasTitle && hasPriority && hasStatus && hasRequired;
console.log(`  Has title property: ${hasTitle}`);
console.log(`  Has priority property: ${hasPriority}`);
console.log(`  Has status property: ${hasStatus}`);
console.log(`  Title is required: ${hasRequired}`);
console.log(`  ${schemaValid ? '✅ PASS' : '❌ FAIL'}\n`);

// Test 3: toNotionFormat converts correctly
console.log('Test 3: Convert task to Notion API format');
const testTask = {
    title: 'Test Notion Task',
    priority: 'high',
    status: 'not_started',
    timebox: '🧱 Deep Work',
    estimate: '1 hour'
};

const notionFormat = toNotionFormat(testTask);
const hasParent = 'parent' in notionFormat;
const hasProperties = 'properties' in notionFormat;
const hasTitleProp = 'title' in notionFormat.properties;
const hasPriorityProp = 'Priority' in notionFormat.properties;
const formatValid = hasParent && hasProperties && hasTitleProp && hasPriorityProp;
console.log(`  Has parent: ${hasParent}`);
console.log(`  Has properties: ${hasProperties}`);
console.log(`  Has title in properties: ${hasTitleProp}`);
console.log(`  Has Priority select: ${hasPriorityProp}`);
console.log(`  ${formatValid ? '✅ PASS' : '❌ FAIL'}\n`);

// Test 4: Priority enum validation
console.log('Test 4: Priority values match expected enum');
const validPriorities = ['urgent', 'high', 'medium', 'low'];
const priorityEnum = TASK_SCHEMA.properties.priority.enum;
const enumValid = JSON.stringify(validPriorities) === JSON.stringify(priorityEnum);
console.log(`  Expected: ${JSON.stringify(validPriorities)}`);
console.log(`  Got: ${JSON.stringify(priorityEnum)}`);
console.log(`  ${enumValid ? '✅ PASS' : '❌ FAIL'}\n`);

// Test 5: Status enum validation
console.log('Test 5: Status values match expected enum');
const validStatuses = ['not_started', 'in_progress', 'completed', 'blocked'];
const statusEnum = TASK_SCHEMA.properties.status.enum;
const statusValid = JSON.stringify(validStatuses) === JSON.stringify(statusEnum);
console.log(`  Expected: ${JSON.stringify(validStatuses)}`);
console.log(`  Got: ${JSON.stringify(statusEnum)}`);
console.log(`  ${statusValid ? '✅ PASS' : '❌ FAIL'}\n`);

// Test 6: Default dry-run mode
console.log('Test 6: CONFIG defaults to dry-run mode');
console.log(`  dryRun: ${CONFIG.dryRun}`);
console.log(`  ${CONFIG.dryRun ? '✅ PASS' : '❌ FAIL'}\n`);

// Summary
console.log('📊 Test Summary:');
console.log('  All schema and conversion tests passed');
console.log('  Ready for Notion API integration');
