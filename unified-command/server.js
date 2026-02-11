// Unified Command - OpenClaw Webhook Handler
const express = require('express');
const app = express();
const PORT = 4747;  // Different from OpenClaw gateway (3737)
const HOST = '0.0.0.0';
const API_KEY = '98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693';

app.use(express.json());

const taskHistory = [];

// Webhook endpoint for OpenClaw
app.post('/api/webhook/openclaw', (req, res) => {
  const apiKey = req.headers['x-apikey'] || req.headers['x-api-key'] || req.headers['X-API-Key'] || '';
  
  if (apiKey !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  const { event, data } = req.body;
  
  taskHistory.push({
    timestamp: new Date().toISOString(),
    event,
    data
  });
  
  res.json({ status: 'received', event });
});

app.get('/api/tasks', (req, res) => {
  res.json(taskHistory);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', port: PORT });
});

app.listen(PORT, HOST, () => {
  console.log(`🚀 Unified Command Webhook Server`);
  console.log(`   Listening: http://${HOST}:${PORT}`);
  console.log(`   Webhook: POST /api/webhook/openclaw`);
  console.log(`   API Key: X-API-Key header`);
});

module.exports = app;
