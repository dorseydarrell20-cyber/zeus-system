// Unified Command - OpenClaw Webhook Handler (Enhanced)
// Enhanced with session event processing, long-running task detection, WebSocket real-time updates, and stats

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const PORT = 4747;
const HOST = '0.0.0.0';
const API_KEY = '98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693';

// Create HTTP server and WebSocket server
const server = http.createServer(app);
const wss = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// WebSocket clients registry
const wsClients = new Set();

// WebSocket broadcast helper
function broadcast(event, data) {
  const payload = JSON.stringify({ event, data, timestamp: new Date().toISOString() });
  wsClients.forEach(client => {
    if (client.readyState === 1) { // OPEN
      client.send(payload);
    }
  });
}

// WebSocket connection handler
wss.on('connection', (socket) => {
  wsClients.add(socket);
  logger.info('WebSocket client connected', { totalClients: wsClients.size });
  
  // Send initial state
  socket.send(JSON.stringify({
    event: 'connected',
    data: { totalEvents: sessionEvents.length, activeSessions: activeSessions.size },
    timestamp: new Date().toISOString()
  }));
  
  socket.on('close', () => {
    wsClients.delete(socket);
    logger.info('WebSocket client disconnected', { totalClients: wsClients.size });
  });
  
  socket.on('error', (err) => {
    logger.error('WebSocket error', { message: err.message });
  });
});

// Logging utilities
const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };
let currentLogLevel = process.env.LOG_LEVEL || 'INFO';

function log(level, message, data = null) {
  if (LOG_LEVELS[level] >= LOG_LEVELS[currentLogLevel]) {
    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level}]`;
    if (data) {
      console.log(`${prefix} ${message}`, JSON.stringify(data));
    } else {
      console.log(`${prefix} ${message}`);
    }
  }
}

const logger = {
  debug: (msg, data) => log('DEBUG', msg, data),
  info: (msg, data) => log('INFO', msg, data),
  warn: (msg, data) => log('WARN', msg, data),
  error: (msg, data) => log('ERROR', msg, data)
};

// Session event storage with timestamp tracking
const sessionEvents = [];
const LONG_RUNNING_THRESHOLD_MS = 30 * 60 * 1000; // 30 minutes
const TIMEOUT_ALERT_THRESHOLD_MS = 60 * 60 * 1000; // 1 hour - alert on timeout

// Timeout alerts registry
const timeoutAlerts = new Set();

// Track sessions with timestamps
const activeSessions = new Map();
const completedTasks = [];
const taskHistory = [];

// Helper: Check if task is long-running
function isLongRunning(startTime) {
  if (!startTime) return false;
  return (Date.now() - new Date(startTime).getTime()) > LONG_RUNNING_THRESHOLD_MS;
}

// Helper: Get task duration
function getTaskDuration(startTime) {
  if (!startTime) return null;
  return Date.now() - new Date(startTime).getTime();
}

// API Key middleware
function authenticate(req, res, next) {
  const apiKey = req.headers['x-apikey'] || req.headers['x-api-key'] || req.headers['X-API-Key'] || '';
  if (apiKey !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// ============= MIDDLEWARE =============
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, { query: req.query });
  next();
});

// ============= WEBHOOK ENDPOINTS =============

// Main webhook endpoint
app.post('/api/webhook/openclaw', authenticate, async (req, res) => {
  const { event, data, sessionId } = req.body;
  const timestamp = new Date().toISOString();
  
  const sessionInfo = {
    timestamp,
    event,
    data,
    sessionId: sessionId || data?.sessionId || 'unknown'
  };
  
  sessionEvents.push(sessionInfo);
  
  // Process session events
  if (event === 'session.start' || event === 'session.update') {
    activeSessions.set(sessionInfo.sessionId, {
      ...sessionInfo,
      lastUpdate: timestamp
    });
    logger.info(`Session ${event}`, { sessionId: sessionInfo.sessionId });
  }
  
  // Process task events with long-running detection
  if (event === 'task.started' && data?.startedAt) {
    const longRunning = isLongRunning(data.startedAt);
    sessionInfo.data = { ...data, longRunning };
    logger.info(`Task started`, { taskId: data.taskId || data.id, longRunning });
  }
  
  if (event === 'task.completed') {
    const duration = getTaskDuration(data?.startedAt);
    sessionInfo.data = { 
      ...data, 
      durationMs: duration,
      durationFormatted: duration ? formatDuration(duration) : null
    };
    completedTasks.push(sessionInfo);
    if (data?.taskId || data?.id) {
      activeSessions.delete(data.taskId || data.id);
    }
    logger.info(`Task completed`, { taskId: data?.taskId || data?.id, duration });
  }
  
  // Keep only last 1000 events
  if (sessionEvents.length > 1000) {
    sessionEvents.shift();
  }
  
  // Broadcast event to WebSocket clients
  broadcast('event', sessionInfo);
  
  res.json({ status: 'received', event, timestamp });
});

// ============= STATS ENDPOINT =============

app.get('/api/stats', authenticate, (req, res) => {
  const now = Date.now();
  
  // Calculate session stats
  const sessions = Array.from(activeSessions.values());
  
  // Calculate task stats
  const longRunningTasks = sessions.filter(s => 
    s.event === 'task.started' && isLongRunning(s.data?.startedAt)
  );
  
  // Calculate event stream stats
  const recentEvents = sessionEvents.filter(e => {
    const eventTime = new Date(e.timestamp).getTime();
    return (now - eventTime) < 3600000; // Last hour
  });
  
  res.json({
    summary: {
      totalEvents: sessionEvents.length,
      activeSessions: activeSessions.size,
      completedTasks: completedTasks.length,
      longRunningTasks: longRunningTasks.length
    },
    timestamps: {
      serverStart: serverStartTime,
      now: new Date().toISOString(),
      uptimeSeconds: Math.floor((now - serverStartTime) / 1000)
    },
    longRunningTasks: longRunningTasks.map(t => ({
      taskId: t.data?.taskId || t.data?.id,
      startedAt: t.data?.startedAt,
      duration: getTaskDuration(t.data?.startedAt),
      longRunning: true
    })),
    recentEventCount: recentEvents.length,
    eventRatePerHour: recentEvents.length
  });
});

// ============= EXISTING ENDPOINTS =============

app.get('/api/tasks', authenticate, (req, res) => {
  res.json({
    active: Array.from(activeSessions.values()),
    completed: completedTasks,
    all: taskHistory
  });
});

app.get('/api/events', authenticate, (req, res) => {
  const { limit = 100, type, since } = req.query;
  let events = [...sessionEvents];
  
  if (type) {
    events = events.filter(e => e.event === type);
  }
  
  if (since) {
    const sinceTime = new Date(since).getTime();
    events = events.filter(e => new Date(e.timestamp).getTime() > sinceTime);
  }
  
  res.json(events.slice(-parseInt(limit)));
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    port: PORT,
    uptimeSeconds: Math.floor((Date.now() - serverStartTime) / 1000),
    timestamp: new Date().toISOString(),
    logLevel: currentLogLevel
  });
});

app.get('/api/log-level', (req, res) => {
  res.json({ level: currentLogLevel });
});

app.post('/api/log-level', authenticate, (req, res) => {
  const { level } = req.body;
  if (LOG_LEVELS[level] !== undefined) {
    currentLogLevel = level;
    logger.info(`Log level changed to ${level}`);
    res.json({ status: 'ok', level: currentLogLevel });
  } else {
    res.status(400).json({ error: 'Invalid log level' });
  }
});

// ============= SERVER START =============
const serverStartTime = Date.now();

server.listen(PORT, HOST, () => {
  logger.info(`🚀 Unified Command Webhook Server`, { port: PORT, host: HOST });
  logger.info(`   Webhook: POST /api/webhook/openclaw`);
  logger.info(`   Stats: GET /api/stats`);
  logger.info(`   Events: GET /api/events`);
  logger.info(`   Health: GET /health`);
  logger.info(`   WebSocket: ws://${HOST}:${PORT}`);
  logger.info(`   API Key: X-API-Key header required`);
});

// Helper function to format duration
function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

// ============= TIMEOUT ALERT SYSTEM =============

// Check for timeout conditions every 5 minutes
setInterval(() => {
  const now = Date.now();
  
  activeSessions.forEach((session, id) => {
    if (session.event === 'task.started' && session.data?.startedAt) {
      const duration = now - new Date(session.data.startedAt).getTime();
      const taskId = session.data.taskId || session.data.id || id;
      
      // Check for timeout threshold (1 hour)
      if (duration > TIMEOUT_ALERT_THRESHOLD_MS) {
        const alertKey = `timeout:${taskId}`;
        if (!timeoutAlerts.has(alertKey)) {
          timeoutAlerts.add(alertKey);
          logger.warn('Task timeout alert', { taskId, durationMs: duration, formatted: formatDuration(duration) });
          broadcast('timeout_alert', {
            taskId,
            startedAt: session.data.startedAt,
            durationMs: duration,
            formatted: formatDuration(duration)
          });
        }
      }
      
      // Check for long-running threshold (30 min)
      if (duration > LONG_RUNNING_THRESHOLD_MS && duration <= TIMEOUT_ALERT_THRESHOLD_MS) {
        const alertKey = `longrunning:${taskId}`;
        if (!timeoutAlerts.has(alertKey)) {
          timeoutAlerts.add(alertKey);
          logger.info('Long-running task', { taskId, durationMs: duration, formatted: formatDuration(duration) });
          broadcast('long_running', {
            taskId,
            startedAt: session.data.startedAt,
            durationMs: duration,
            formatted: formatDuration(duration)
          });
        }
      }
    }
  });
}, 5 * 60 * 1000); // Every 5 minutes

// ============= OPENCLAW PROXY ENDPOINTS =============

// Proxy to OpenClaw API (for dashboard to get live data)
const OPENCLAW_URL = process.env.OPENCLAW_URL || 'http://10.0.0.214:3737';
const OPENCLAW_API_KEY = process.env.OPENCLAW_API_KEY || 'openclaw-api-key-2026';

app.get('/api/openclaw/status', authenticate, async (req, res) => {
  try {
    const axios = require('axios');
    const response = await axios.get(`${OPENCLAW_URL}/api/status`, {
      headers: { 'X-API-Key': OPENCLAW_API_KEY },
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    logger.error('OpenClaw status fetch failed', { message: error.message });
    res.status(502).json({ error: 'OpenClaw unreachable', details: error.message });
  }
});

app.get('/api/openclaw/sessions', authenticate, async (req, res) => {
  try {
    const axios = require('axios');
    const response = await axios.get(`${OPENCLAW_URL}/api/sessions`, {
      headers: { 'X-API-Key': OPENCLAW_API_KEY },
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    logger.error('OpenClaw sessions fetch failed', { message: error.message });
    res.status(502).json({ error: 'OpenClaw unreachable', details: error.message });
  }
});

app.get('/api/openclaw/tasks', authenticate, async (req, res) => {
  try {
    const axios = require('axios');
    const response = await axios.get(`${OPENCLAW_URL}/api/tasks`, {
      headers: { 'X-API-Key': OPENCLAW_API_KEY },
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    logger.error('OpenClaw tasks fetch failed', { message: error.message });
    res.status(502).json({ error: 'OpenClaw unreachable', details: error.message });
  }
});

// ============= CONFIG ENDPOINT =============

app.get('/api/config', authenticate, (req, res) => {
  res.json({
    openclawUrl: OPENCLAW_URL,
    logLevel: currentLogLevel,
    longRunningThresholdMs: LONG_RUNNING_THRESHOLD_MS,
    features: {
      sessionTracking: true,
      taskMonitoring: true,
      longRunningDetection: true,
      openclawProxy: true
    }
  });
});

module.exports = app;
