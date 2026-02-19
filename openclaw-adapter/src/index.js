// OpenClaw Polling Adapter
// Purpose: Poll OpenClaw API on 10.0.0.214:3737 and forward events to Unified Command on localhost:4747
// Alternative to blocked webhook configuration

require('dotenv').config();

const axios = require('axios');
const express = require('express');

const CONFIG = {
  OPENCLAW_URL: process.env.OPENCLAW_URL || 'http://127.0.0.1:18789',
  OPENCLAW_API_KEY: process.env.OPENCLAW_API_KEY || 'openclaw-api-key-2026',
  UNIFIED_CMD_URL: process.env.UNIFIED_CMD_URL || 'http://127.0.0.1:4747',
  UNIFIED_CMD_API_KEY: process.env.UNIFIED_CMD_API_KEY || '98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693',
  POLL_INTERVAL_MS: parseInt(process.env.POLL_INTERVAL_MS) || 5000,
  PORT: parseInt(process.env.PORT) || 3737,
  HOST: process.env.HOST || '0.0.0.0'
};

const app = express();
app.use(express.json());

// Track last known state to detect changes
let lastSessionState = null;
let lastTaskState = new Map();
let eventCount = 0;

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    config: {
      openclawUrl: CONFIG.OPENCLAW_URL,
      pollIntervalMs: CONFIG.POLL_INTERVAL_MS,
      unifiedCmdUrl: CONFIG.UNIFIED_CMD_URL
    },
    stats: {
      eventsForwarded: eventCount,
      uptimeSeconds: Math.floor(process.uptime())
    }
  });
});

app.get('/status', (req, res) => {
  res.json({
    lastSessionState,
    taskStateSize: lastTaskState.size,
    eventsForwarded: eventCount
  });
});

// Forward event to Unified Command
async function forwardEvent(eventType, data) {
  try {
    await axios.post(`${CONFIG.UNIFIED_CMD_URL}/api/webhook/openclaw`, {
      event: eventType,
      data,
      source: 'openclaw-adapter',
      timestamp: new Date().toISOString()
    }, {
      headers: { 'X-API-Key': CONFIG.UNIFIED_CMD_API_KEY }
    });
    eventCount++;
    console.log(`📨 Forwarded: ${eventType}`, data?.taskId || '');
    return true;
  } catch (error) {
    console.error(`❌ Failed to forward ${eventType}:`, error.message);
    return false;
  }
}

// Poll OpenClaw for session updates
async function pollOpenClaw() {
  try {
    // Get session info
    const sessionRes = await axios.get(`${CONFIG.OPENCLAW_URL}/api/session`, {
      headers: { 'X-API-Key': CONFIG.OPENCLAW_API_KEY }
    });
    
    const currentState = sessionRes.data;
    
    // Detect session changes
    if (lastSessionState && JSON.stringify(lastSessionState) !== JSON.stringify(currentState)) {
      await forwardEvent('session.update', { previous: lastSessionState, current: currentState });
    }
    lastSessionState = currentState;
    
    // Get active tasks
    const tasksRes = await axios.get(`${CONFIG.OPENCLAW_URL}/api/tasks`, {
      headers: { 'X-API-Key': CONFIG.OPENCLAW_API_KEY }
    });
    
    const tasks = tasksRes.data || [];
    
    // Detect task changes
    for (const task of tasks) {
      const prevState = lastTaskState.get(task.id);
      
      if (!prevState) {
        // New task
        await forwardEvent('task.started', task);
      } else if (prevState.status !== task.status) {
        // Status changed
        await forwardEvent('task.status_changed', { 
          taskId: task.id, 
          previousStatus: prevState.status, 
          currentStatus: task.status,
          task 
        });
      }
      
      // Update stored state
      lastTaskState.set(task.id, { ...task });
    }
    
    // Clean up completed tasks from tracking
    for (const [id, state] of lastTaskState) {
      if (state.status === 'completed' || state.status === 'failed') {
        await forwardEvent('task.completed', { taskId: id, finalState: state });
        lastTaskState.delete(id);
      }
    }
    
  } catch (error) {
    console.error('Polling error:', error.message);
  }
}

// Start polling
let pollInterval = null;

app.on('ready', async () => {
  console.log('🚀 OpenClaw Polling Adapter Starting');
  console.log(`   Polling: ${CONFIG.OPENCLAW_URL}`);
  console.log(`   Forwarding to: ${CONFIG.UNIFIED_CMD_URL}`);
  console.log(`   Health: http://${CONFIG.HOST}:${CONFIG.PORT}/health`);
  
  // Initial poll
  await pollOpenClaw();
  
  // Start polling interval
  pollInterval = setInterval(pollOpenClaw, CONFIG.POLL_INTERVAL_MS);
  
  console.log(`✅ Adapter running - polling every ${CONFIG.POLL_INTERVAL_MS}ms`);
});

// Start server
app.listen(CONFIG.PORT, CONFIG.HOST, () => {
  app.emit('ready');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Shutting down...');
  if (pollInterval) clearInterval(pollInterval);
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Interrupted...');
  if (pollInterval) clearInterval(pollInterval);
  process.exit(0);
});

module.exports = app;
