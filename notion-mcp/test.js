/**
 * Notion MCP Server - Test Suite
 * Tests the Notion Task Sync functionality
 * Run with: npm test
 */

const http = require('http');

// Configuration
const BASE_URL = process.env.NOTION_MCP_URL || 'http://localhost:3001';
const DRY_RUN = process.env.NOTION_DRY_RUN === 'false' ? false : true;

console.log(`
╔════════════════════════════════════════════════════════════╗
║     Notion MCP Server - Test Suite                         ║
║     Mode: ${DRY_RUN ? '🔍 DRY RUN (safe)' : '🚀 LIVE (creates tasks)'}                          ║
╚════════════════════════════════════════════════════════════╝
`);

// Helper function to make HTTP requests
function request(method, path, body = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, data });
                }
            });
        });

        req.on('error', reject);

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

// Test functions
const tests = [
    {
        name: 'Health Check',
        async test() {
            const response = await request('GET', '/health');
            console.log(`  ${response.status === 200 ? '✅' : '❌'} Health: ${response.data.status}`);
            console.log(`     Dry Run: ${response.data.dryRun}, Configured: ${response.data.configured}`);
            return response.status === 200;
        }
    },
    {
        name: 'Preview Task',
        async test() {
            const response = await request('POST', '/api/sync/preview', {
                title: 'Test Task from Sprint 3',
                description: 'Testing Notion MCP integration',
                priority: 'Medium',
                status: 'Not Started',
                timebox: 'Quick Win',
                source: 'Test Suite'
            });
            const icon = response.data.preview || response.data.success ? '✅' : '❌';
            console.log(`  ${icon} Preview: ${response.data.message?.substring(0, 50) || 'OK'}`);
            return response.status === 200;
        }
    },
    {
        name: 'Create Single Task',
        async test() {
            const response = await request('POST', '/api/sync/task', {
                title: 'Sprint 3 Integration Test',
                description: 'This task was created during Night Shift Sprint 3',
                priority: 'High',
                status: 'Not Started',
                timebox: 'Quick Win',
                source: 'Night Shift Sprint 3'
            });
            
            if (response.data.dryRun) {
                console.log(`  🔍 Dry Run Mode - Task NOT created in Notion`);
                console.log(`     Preview title: "${response.data.task?.title}"`);
                return true;
            }
            
            if (response.data.success) {
                console.log(`  ✅ Created: ${response.data.task?.title}`);
                console.log(`     Notion ID: ${response.data.notionId}`);
                console.log(`     URL: ${response.data.url}`);
                return true;
            }
            
            console.log(`  ❌ Failed: ${response.data.error || 'Unknown error'}`);
            return false;
        }
    },
    {
        name: 'Bulk Sync Tasks',
        async test() {
            const tasks = [
                { title: 'Bulk Task 1', priority: 'High', timebox: 'Quick Win' },
                { title: 'Bulk Task 2', priority: 'Medium', timebox: 'Deep Work' },
                { title: 'Bulk Task 3', priority: 'Low', timebox: 'Extended' }
            ];
            
            const response = await request('POST', '/api/sync/bulk', { tasks });
            
            if (response.data.dryRun) {
                console.log(`  🔍 Dry Run Mode - ${response.data.total} tasks would be synced`);
                return true;
            }
            
            console.log(`  ✅ Bulk Sync: ${response.data.success}/${response.data.total} tasks synced`);
            console.log(`     Failed: ${response.data.failed}`);
            return response.data.failed === 0;
        }
    },
    {
        name: 'Sync History',
        async test() {
            const response = await request('GET', '/api/sync/history');
            console.log(`  ✅ Total Synced: ${response.data.totalSynced}`);
            console.log(`     Last Sync: ${response.data.lastSync || 'Never'}`);
            console.log(`     Failed: ${response.data.failedTasks?.length || 0}`);
            return true;
        }
    }
];

// Run tests
async function runTests() {
    let passed = 0;
    let failed = 0;

    for (const test of tests) {
        console.log(`\n🧪 ${test.name}`);
        try {
            const result = await test.test();
            if (result) {
                passed++;
            } else {
                failed++;
            }
        } catch (error) {
            console.log(`  ❌ Error: ${error.message}`);
            failed++;
        }
    }

    console.log(`
╔════════════════════════════════════════════════════════════╗
║                   Test Results                             ║
║     ✅ Passed: ${passed}                                           ║
║     ❌ Failed: ${failed}                                           ║
╚════════════════════════════════════════════════════════════╝
    `);

    process.exit(failed > 0 ? 1 : 0);
}

runTests();
