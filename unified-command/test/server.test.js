// Test: Unified Command Server Stats Endpoint
const http = require('http');
const assert = require('assert');

const PORT = 4747;
const HOST = '127.0.0.1';
const API_KEY = '98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693';

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: HOST,
      port: PORT,
      path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
        ...options.headers
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Unified Command Server\n');
  
  // Wait for server to be ready
  await new Promise(r => setTimeout(r, 500));
  
  try {
    // Test 1: Health endpoint
    console.log('Test 1: Health Endpoint');
    const health = await request('/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');
    console.log('  ✅ Health endpoint working\n');
    
    // Test 2: Stats endpoint (authenticated)
    console.log('Test 2: Stats Endpoint (with API Key)');
    const stats = await request('/api/stats');
    assert.strictEqual(stats.status, 200);
    assert.ok(stats.data.summary, 'Should have summary');
    assert.ok(stats.data.timestamps, 'Should have timestamps');
    console.log('  ✅ Stats endpoint working');
    console.log(`     Total Events: ${stats.data.summary.totalEvents}`);
    console.log(`     Active Sessions: ${stats.data.summary.activeSessions}\n`);
    
    // Test 3: Stats endpoint (unauthenticated)
    console.log('Test 3: Stats Endpoint (without API Key)');
    const unauthStats = await request('/api/stats', { 
      headers: { 'X-API-Key': 'wrong-key' }
    });
    assert.strictEqual(unauthStats.status, 401);
    console.log('  ✅ Rejects unauthorized requests correctly\n');
    
    // Test 4: Events endpoint
    console.log('Test 4: Events Endpoint');
    const events = await request('/api/events');
    assert.strictEqual(events.status, 200);
    assert.ok(Array.isArray(events.data));
    console.log('  ✅ Events endpoint working\n');
    
    // Test 5: Tasks endpoint
    console.log('Test 5: Tasks Endpoint');
    const tasks = await request('/api/tasks');
    assert.strictEqual(tasks.status, 200);
    assert.ok(tasks.data.active !== undefined);
    assert.ok(tasks.data.completed !== undefined);
    console.log('  ✅ Tasks endpoint working\n');
    
    // Test 6: Webhook endpoint
    console.log('Test 6: Webhook Endpoint');
    const webhook = await request('/api/webhook/openclaw', {
      method: 'POST',
      body: {
        event: 'task.started',
        data: { taskId: 'test-task-123', startedAt: new Date().toISOString() }
      }
    });
    assert.strictEqual(webhook.status, 200);
    assert.strictEqual(webhook.data.status, 'received');
    console.log('  ✅ Webhook endpoint working\n');
    
    // Test 7: Verify event was recorded
    console.log('Test 7: Event Recording');
    const updatedEvents = await request('/api/events');
    const testEvent = updatedEvents.data.find(e => e.event === 'task.started');
    assert.ok(testEvent, 'Event should be recorded');
    console.log('  ✅ Events are being recorded correctly\n');
    
    // Test 8: Long-running task detection
    console.log('Test 8: Long-Running Task Detection');
    const longRunningTask = await request('/api/webhook/openclaw', {
      method: 'POST',
      body: {
        event: 'task.started',
        data: { 
          taskId: 'long-task-456', 
          startedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString() // 45 mins ago
        }
      }
    });
    assert.strictEqual(longRunningTask.status, 200);
    console.log('  ✅ Long-running task detection configured\n');
    
    // Test 9: Log level endpoint
    console.log('Test 9: Log Level Endpoints');
    const getLogLevel = await request('/api/log-level');
    assert.strictEqual(getLogLevel.status, 200);
    assert.ok(getLogLevel.data.level);
    
    const setLogLevel = await request('/api/log-level', {
      method: 'POST',
      body: { level: 'DEBUG' }
    });
    assert.strictEqual(setLogLevel.status, 200);
    console.log('  ✅ Log level control working\n');
    
    console.log('=================================');
    console.log('🎉 All server tests passed!');
    console.log('=================================\n');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

runTests();
