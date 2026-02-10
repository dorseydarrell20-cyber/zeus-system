// Unified Command - OpenClaw Webhook Handler
require('dotenv').config();
const express = require('express');
const app = express();

const PORT = process.env.SERVER_PORT || 3737;
const HOST = process.env.SERVER_HOST || '0.0.0.0';
const WEBHOOK_KEY = process.env.OPENCLAW_WEBHOOK_KEY || 'openclaw-webhook-secret';
const OPENCLAW_URL = process.env.OPENCLAW_URL || 'http://10.0.0.67:3737';

app.use(express.json());

// Store task updates
const taskHistory = [];

// Webhook endpoint for OpenClaw
app.post('/api/webhook/openclaw', (req, res) => {
  const apiKey = req.headers['x-apikey'] || req.headers['X-API-Key'] || req.headers['x-api-key'];
  
  if (apiKey !== WEBHOOK_KEY) {
    console.log('❌ Invalid API key received');
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const { event, data, taskId } = req.body;
  
  console.log(`📥 Webhook received: ${event}`);
  console.log(`   Task ID: ${taskId}`);
  console.log(`   Data: ${JSON.stringify(data)}`);
  
  // Store task update
  taskHistory.push({
    timestamp: new Date().toISOString(),
    event,
    taskId,
    data
  });
  
  res.json({ status: 'received', taskId });
});

// Get task history
app.get('/api/tasks', (req, res) => {
  res.json(taskHistory);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', openclawUrl: OPENCLAW_URL });
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`🚀 Unified Command Webhook Server`);
  console.log(`   Listening: http://${HOST}:${PORT}`);
  console.log(`   OpenClaw URL: ${OPENCLAW_URL}`);
  console.log(`   Webhook endpoint: POST /api/webhook/openclaw`);
  console.log(`   API Key required: X-API-Key header`);
});

module.exports = app;
