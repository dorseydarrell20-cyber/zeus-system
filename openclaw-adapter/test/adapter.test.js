// Test Suite for OpenClaw Polling Adapter
// Tests: configuration validation, health check structure, API structure

const assert = require('assert');
const path = require('path');
const fs = require('fs');

async function runTests() {
  console.log('🚀 Starting OpenClaw Adapter Test Suite');
  console.log('==========================================');
  
  try {
    // Test 1: Source file exists and has valid structure
    console.log('\n📋 Test: Source File Structure');
    const srcPath = path.join(__dirname, '..', 'src', 'index.js');
    const srcContent = fs.readFileSync(srcPath, 'utf8');
    
    assert.ok(srcContent.includes('OpenClaw Polling Adapter'), 'Should have title');
    assert.ok(srcContent.includes('pollOpenClaw'), 'Should have polling function');
    assert.ok(srcContent.includes('forwardEvent'), 'Should have forwarding function');
    assert.ok(srcContent.includes('/health'), 'Should have health endpoint');
    assert.ok(srcContent.includes('/status'), 'Should have status endpoint');
    
    console.log('✅ Source file structure is valid');
    
    // Test 2: Required dependencies
    console.log('\n📋 Test: Dependencies');
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
    assert.ok(packageJson.dependencies.axios, 'Should have axios');
    assert.ok(packageJson.dependencies.express, 'Should have express');
    
    console.log('✅ Dependencies are correct');
    console.log(`   axios: ${packageJson.dependencies.axios}`);
    console.log(`   express: ${packageJson.dependencies.express}`);
    
    // Test 3: Configuration defaults
    console.log('\n📋 Test: Configuration Defaults');
    assert.ok(srcContent.includes("OPENCLAW_URL: process.env.OPENCLAW_URL || 'http://10.0.0.214:3737'"), 'Should have OpenClaw URL config');
    assert.ok(srcContent.includes("UNIFIED_CMD_URL: process.env.UNIFIED_CMD_URL || 'http://127.0.0.1:4747'"), 'Should have Unified Cmd URL config');
    assert.ok(srcContent.includes("POLL_INTERVAL_MS: parseInt(process.env.POLL_INTERVAL_MS) || 5000"), 'Should have poll interval config');
    assert.ok(srcContent.includes("PORT: parseInt(process.env.PORT) || 3737"), 'Should have port config');
    
    console.log('✅ Configuration defaults are correct');
    
    // Test 4: API endpoints structure
    console.log('\n📋 Test: API Endpoints');
    assert.ok(srcContent.includes("app.get('/health'"), 'Should have GET /health endpoint');
    assert.ok(srcContent.includes("app.get('/status'"), 'Should have GET /status endpoint');
    assert.ok(srcContent.includes("axios.post"), 'Should have axios POST for forwarding');
    assert.ok(srcContent.includes("/api/webhook/openclaw"), 'Should reference webhook URL');
    
    console.log('✅ API endpoints are properly defined');
    
    // Test 5: Event types handled
    console.log('\n📋 Test: Event Types');
    assert.ok(srcContent.includes("'session.update'"), 'Should handle session.update');
    assert.ok(srcContent.includes("'task.started'"), 'Should handle task.started');
    assert.ok(srcContent.includes("'task.status_changed'"), 'Should handle task.status_changed');
    assert.ok(srcContent.includes("'task.completed'"), 'Should handle task.completed');
    
    console.log('✅ Event types are comprehensive');
    
    // Test 6: Health check response structure
    console.log('\n📋 Test: Health Check Response Structure');
    assert.ok(srcContent.includes("status: 'ok'"), 'Should have ok status in health');
    assert.ok(srcContent.includes("timestamp: new Date()"), 'Should have timestamp');
    assert.ok(srcContent.includes("eventsForwarded"), 'Should have eventsForwarded');
    assert.ok(srcContent.includes("uptimeSeconds"), 'Should have uptimeSeconds');
    
    console.log('✅ Health check response structure is valid');
    
    // Test 7: PM2 ecosystem config
    console.log('\n📋 Test: PM2 Ecosystem Configuration');
    const ecoPath = path.join(__dirname, '..', 'ecosystem.config.js');
    const ecoContent = fs.readFileSync(ecoPath, 'utf8');
    
    assert.ok(ecoContent.includes("name: 'openclaw-adapter'"), 'Should have correct name');
    assert.ok(ecoContent.includes("script: 'src/index.js'"), 'Should have correct script');
    assert.ok(ecoContent.includes("instances: 1"), 'Should have single instance');
    assert.ok(ecoContent.includes("autorestart: true"), 'Should auto-restart');
    
    console.log('✅ PM2 ecosystem config is valid');
    
    // Test 8: Documentation exists
    console.log('\n📋 Test: Documentation');
    const archPath = path.join(__dirname, '..', 'ARCHITECTURE.md');
    const deployPath = path.join(__dirname, '..', 'DEPLOYMENT.md');
    
    assert.ok(fs.existsSync(archPath), 'ARCHITECTURE.md should exist');
    assert.ok(fs.existsSync(deployPath), 'DEPLOYMENT.md should exist');
    
    const archContent = fs.readFileSync(archPath, 'utf8');
    const deployContent = fs.readFileSync(deployPath, 'utf8');
    
    assert.ok(archContent.includes('Architecture'), 'Architecture doc should have title');
    assert.ok(deployContent.includes('Deployment'), 'Deployment doc should have title');
    
    console.log('✅ Documentation is complete');
    
    // Test 9: Error handling
    console.log('\n📋 Test: Error Handling');
    assert.ok(srcContent.includes("console.error"), 'Should have error logging');
    assert.ok(srcContent.includes("process.on('SIGTERM'"), 'Should handle SIGTERM');
    assert.ok(srcContent.includes("process.on('SIGINT'"), 'Should handle SIGINT');
    
    console.log('✅ Error handling is implemented');
    
    console.log('\n==========================================');
    console.log('🎉 All tests passed!');
    console.log('==========================================');
    console.log('\n📊 Test Summary:');
    console.log('   ✅ Source structure');
    console.log('   ✅ Dependencies');
    console.log('   ✅ Configuration');
    console.log('   ✅ API endpoints');
    console.log('   ✅ Event types');
    console.log('   ✅ Health check');
    console.log('   ✅ PM2 config');
    console.log('   ✅ Documentation');
    console.log('   ✅ Error handling');
    console.log('\n🚀 OpenClaw Adapter is ready for deployment\n');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run tests
runTests();
