/**
 * Zeus Event Client - Process OpenClaw session events
 * 
 * Usage:
 *   const zeus = require('./integrations/zeus-client');
 *   zeus.connect();
 *   zeus.on('task.completed', (event) => { ... });
 */

const EventEmitter = require('events');
const http = require('http');
const https = require('https');

// Configuration
const SERVER_URL = process.env.UNIFIED_COMMAND_URL || 'http://localhost:4747';
const API_KEY = process.env.UNIFIED_COMMAND_API_KEY || '98857be0b45ffd85e33a155e3279f9b20c8c4902f2465693';
const POLL_INTERVAL_MS = parseInt(process.env.ZEUS_POLL_INTERVAL_MS) || 5000;

// State
const state = {
  connected: false,
  lastEventTimestamp: null,
  sessionStats: {
    totalSessions: 0,
    totalTasks: 0,
    completedTasks: 0,
    longRunningCount: 0
  },
  longRunningTasks: new Map(),
  recentCompletions: []
};

class ZeusClient extends EventEmitter {
  constructor() {
    super();
    this.pollInterval = null;
    this.socket = null;
  }

  /**
   * Connect to Unified Command server
   */
  connect() {
    console.log('[Zeus] Connecting to Unified Command...');
    
    // Try WebSocket first, fall back to polling
    this.tryWebSocket();
    
    // Start polling fallback
    this.pollInterval = setInterval(() => {
      this.pollEvents();
    }, POLL_INTERVAL_MS);
    
    // Initial fetch
    this.pollEvents();
  }

  /**
   * Try WebSocket connection for real-time events
   */
  tryWebSocket() {
    try {
      const io = require('socket.io-client');
      const wsUrl = SERVER_URL.replace('http', 'ws');
      this.socket = io(wsUrl, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 10
      });

      this.socket.on('connect', () => {
        console.log('[Zeus] WebSocket connected');
        state.connected = true;
        this.emit('connected');
      });

      this.socket.on('disconnect', () => {
        console.log('[Zeus] WebSocket disconnected');
        state.connected = false;
        this.emit('disconnected');
      });

      this.socket.on('event', (data) => {
        this.handleEvent(data);
      });

      this.socket.on('long_running', (data) => {
        console.log(`[Zeus] Long-running task: ${data.taskId} (${data.formatted})`);
        state.longRunningTasks.set(data.taskId, data);
        state.sessionStats.longRunningCount = state.longRunningTasks.size;
        this.emit('long_running', data);
      });

      this.socket.on('timeout_alert', (data) => {
        console.log(`[Zeus] Timeout alert: ${data.taskId}`);
        this.emit('timeout_alert', data);
      });

    } catch (err) {
      console.log('[Zeus] WebSocket unavailable, using polling');
    }
  }

  /**
   * Poll for events (fallback when WebSocket unavailable)
   */
  async pollEvents() {
    try {
      const response = await fetch(`${SERVER_URL}/api/events?limit=50`, {
        headers: { 'X-API-Key': API_KEY }
      });
      
      if (response.ok) {
        const events = await response.json();
        state.connected = true;
        
        // Process new events
        for (const event of events) {
          if (!state.lastEventTimestamp || new Date(event.timestamp) > new Date(state.lastEventTimestamp)) {
            this.handleEvent(event);
          }
        }
        
        if (events.length > 0) {
          state.lastEventTimestamp = events[events.length - 1].timestamp;
        }
      }
    } catch (err) {
      state.connected = false;
      console.error('[Zeus] Polling error:', err.message);
    }
  }

  /**
   * Handle incoming event
   */
  handleEvent(event) {
    // Update stats
    state.sessionStats.totalSessions++;
    
    // Emit event to listeners
    this.emit(event.event, event);
    this.emit('any', event);
    
    // Track completions for summary
    if (event.event === 'task.completed') {
      state.sessionStats.completedTasks++;
      state.recentCompletions.push({
        taskId: event.data?.taskId || event.data?.id,
        timestamp: event.timestamp,
        duration: event.data?.durationFormatted
      });
      
      // Keep only last 100 completions
      if (state.recentCompletions.length > 100) {
        state.recentCompletions.shift();
      }
    }
    
    // Track long-running
    if (event.event === 'task.started' && event.data?.longRunning) {
      state.longRunningTasks.set(event.data.taskId || event.data.id, event);
      state.sessionStats.longRunningCount = state.longRunningTasks.size;
    }
  }

  /**
   * Get current session stats
   */
  getStats() {
    return {
      ...state.sessionStats,
      connected: state.connected,
      lastEventTimestamp: state.lastEventTimestamp,
      longRunningTasks: Array.from(state.longRunningTasks.values()),
      recentCompletions: state.recentCompletions.slice(-10)
    };
  }

  /**
   * Fetch stats from server
   */
  async fetchServerStats() {
    try {
      const response = await fetch(`${SERVER_URL}/api/stats`, {
        headers: { 'X-API-Key': API_KEY }
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (err) {
      console.error('[Zeus] Failed to fetch stats:', err.message);
    }
    return null;
  }

  /**
   * Disconnect
   */
  disconnect() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}

// Export singleton instance
const zeus = new ZeusClient();

// CLI usage
if (require.main === module) {
  console.log('Zeus Event Client - Testing connection...\n');
  
  zeus.on('connected', () => {
    console.log('✅ Connected to Unified Command');
    zeus.getStats();
  });
  
  zeus.on('task.completed', (event) => {
    console.log(`✓ Task completed: ${event.data?.taskId} (${event.data?.durationFormatted})`);
  });
  
  zeus.on('long_running', (event) => {
    console.log(`⚠ Long-running: ${event.taskId} (${event.formatted})`);
  });
  
  zeus.on('any', (event) => {
    // Debug: log all events
    console.log(`[${new Date(event.timestamp).toLocaleTimeString()}] ${event.event}`);
  });

  zeus.connect();

  // Handle shutdown
  process.on('SIGINT', () => {
    console.log('\n[Zeus] Disconnecting...');
    zeus.disconnect();
    process.exit(0);
  });
}

module.exports = zeus;
