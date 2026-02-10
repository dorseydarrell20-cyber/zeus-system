// Test Unified Command Webhook Server
const http = require('http');

const SERVER = 'http://localhost:3737';
const WEBHOOK_KEY = 'openclaw-webhook-secret-2026';

async function test() {
  console.log('🧪 Testing Unified Command Server...\n');
  
  // Test 1: Health check
  console.log('1. Testing health endpoint...');
  try {
    const healthRes = await fetch(`${SERVER}/api/health`);
    const healthData = await healthRes.json();
    console.log(`   ✅ Health: ${JSON.stringify(healthData)}\n`);
  } catch (e) {
    console.log(`   ❌ Health check failed: ${e.message}\n`);
    console.log('   Make sure server is running: cd unified-command && npm start');
    return;
  }
  
  // Test 2: Send test webhook (wrong key)
  console.log('2. Testing webhook with wrong API key...');
  try {
    const wrongRes = await fetch(`${SERVER}/api/webhook/openclaw`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'task.test', data: {} })
    });
    console.log(`   ${wrongRes.status === 401 ? '✅' : '❌'} Rejected (status: ${wrongRes.status})\n`);
  } catch (e) {
    console.log(`   ❌ Failed: ${e.message}\n`);
  }
  
  // Test 3: Send valid webhook
  console.log('3. Testing valid webhook...');
  try {
    const validRes = await fetch(`${SERVER}/api/webhook/openclaw`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-API-Key': WEBHOOK_KEY
      },
      body: JSON.stringify({
        event: 'task.completed',
        data: { output: 'Night Shift Sprint 4 complete' },
        taskId: 'night-shift-sprint-4'
      })
    });
    const validData = await validRes.json();
    console.log(`   ✅ Received: ${JSON.stringify(validData)}\n`);
  } catch (e) {
    console.log(`   ❌ Failed: ${e.message}\n`);
  }
  
  // Test 4: Get task history
  console.log('4. Testing task history...');
  try {
    const historyRes = await fetch(`${SERVER}/api/tasks`);
    const historyData = await historyRes.json();
    console.log(`   ✅ Tasks: ${historyData.length} recorded\n`);
  } catch (e) {
    console.log(`   ❌ Failed: ${e.message}\n`);
  }
  
  console.log('✅ All tests complete!');
}

test().catch(console.error);
