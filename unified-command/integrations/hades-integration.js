/**
 * Hades Session Integration - Summarize completed sessions
 * 
 * Hades is a summary/review agent. This integration:
 * - Monitors completed tasks
 * - Generates session summaries
 * - Stores summaries for later review
 * - Triggers notifications for significant events
 */

const fs = require('fs');
const path = require('path');

const SUMMARY_DIR = process.env.HADES_SUMMARY_DIR || './session-summaries';
const MAX_SUMMARIES = parseInt(process.env.HADES_MAX_SUMMARIES) || 100;
const ALERT_THRESHOLD_MS = parseInt(process.env.HADES_ALERT_THRESHOLD_MS) || 3600000; // 1 hour

// State
const summaries = [];
const significantEvents = [];

class HadesIntegration {
  constructor(zeusClient) {
    this.zeus = zeusClient;
    this.summaryDir = SUMMARY_DIR;
    
    // Ensure summary directory exists
    this.ensureDir();
    
    // Bind event handlers
    this.bindEvents();
  }

  /**
   * Ensure summary directory exists
   */
  ensureDir() {
    const fullPath = path.resolve(this.summaryDir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log(`[Hades] Created summary directory: ${fullPath}`);
    }
  }

  /**
   * Bind to Zeus events
   */
  bindEvents() {
    if (!this.zeus) {
      console.log('[Hades] No Zeus client provided, running in standalone mode');
      return;
    }

    this.zeus.on('task.completed', (event) => {
      this.processTaskCompletion(event);
    });

    this.zeus.on('session.update', (event) => {
      this.processSessionUpdate(event);
    });

    this.zeus.on('timeout_alert', (event) => {
      this.processTimeoutAlert(event);
    });
  }

  /**
   * Process task completion
   */
  processTaskCompletion(event) {
    const taskId = event.data?.taskId || event.data?.id;
    const duration = event.data?.durationFormatted;
    const sessionId = event.sessionId;
    
    const summary = {
      id: `task-${Date.now()}`,
      type: 'task_completion',
      taskId,
      sessionId,
      duration,
      timestamp: event.timestamp,
      data: event.data,
      significance: this.calculateSignificance(event.data),
      digest: this.generateDigest(event)
    };

    this.saveSummary(summary);
    this.checkForAlerts(summary);
    
    console.log(`[Hades] Task completed: ${taskId} (${duration}) - Significance: ${summary.significance}`);
  }

  /**
   * Process session update
   */
  processSessionUpdate(event) {
    // Only log significant session events
    if (event.data?.longRunning) {
      const summary = {
        id: `session-${Date.now()}`,
        type: 'long_running_session',
        sessionId: event.sessionId,
        duration: event.data?.durationFormatted,
        timestamp: event.timestamp,
        significance: 'medium',
        digest: `Long-running session detected: ${event.sessionId}`
      };
      
      this.saveSummary(summary);
      console.log(`[Hades] Long-running session: ${event.sessionId}`);
    }
  }

  /**
   * Process timeout alert
   */
  processTimeoutAlert(event) {
    const summary = {
      id: `timeout-${Date.now()}`,
      type: 'timeout_alert',
      taskId: event.taskId,
      duration: event.formatted,
      timestamp: new Date().toISOString(),
      significance: 'high',
      digest: `Task ${event.taskId} timed out after ${event.formatted}`,
      alert: true
    };

    this.saveSummary(summary);
    significantEvents.push(summary);
    
    console.log(`[Hades] ⚠️ TIMEOUT: ${event.taskId} (${event.formatted})`);
  }

  /**
   * Calculate significance of an event
   */
  calculateSignificance(data) {
    if (!data) return 'low';
    
    const durationMs = data.durationMs || 0;
    
    // High significance: very long tasks
    if (durationMs > ALERT_THRESHOLD_MS) {
      return 'high';
    }
    
    // Medium significance: moderately long tasks
    if (durationMs > 30 * 60 * 1000) { // 30 minutes
      return 'medium';
    }
    
    return 'low';
  }

  /**
   * Generate a short digest for the event
   */
  generateDigest(event) {
    const taskId = event.data?.taskId || event.data?.id || 'unknown';
    const duration = event.data?.durationFormatted || 'unknown';
    const eventType = event.event;
    
    return `${eventType.replace('task.', '')}: ${taskId} (${duration})`;
  }

  /**
   * Save summary to disk
   */
  saveSummary(summary) {
    const filename = `${summary.id}.json`;
    const filepath = path.join(this.summaryDir, filename);
    
    try {
      fs.writeFileSync(filepath, JSON.stringify(summary, null, 2));
      summaries.push(summary);
      
      // Cleanup old summaries
      this.pruneSummaries();
      
    } catch (err) {
      console.error(`[Hades] Failed to save summary: ${err.message}`);
    }
  }

  /**
   * Prune old summaries to stay within limit
   */
  pruneSummaries() {
    if (summaries.length <= MAX_SUMMARIES) return;
    
    // Sort by timestamp, remove oldest
    summaries.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    const toRemove = summaries.length - MAX_SUMMARIES;
    for (let i = 0; i < toRemove; i++) {
      const old = summaries.shift();
      const filepath = path.join(this.summaryDir, `${old.id}.json`);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    }
    
    console.log(`[Hades] Pruned ${toRemove} old summaries`);
  }

  /**
   * Check if summary triggers an alert
   */
  checkForAlerts(summary) {
    if (summary.significance === 'high' || summary.alert) {
      significantEvents.push(summary);
      this.emitAlert(summary);
    }
  }

  /**
   * Emit alert (can be hooked into notification system)
   */
  emitAlert(summary) {
    // This can be extended to send Telegram, Slack, etc.
    console.log(`[Hades] 🔔 ALERT: ${summary.digest}`);
    
    // Emit to zeus if available
    if (this.zeus) {
      this.zeus.emit('hades:alert', summary);
    }
  }

  /**
   * Generate daily digest
   */
  generateDailyDigest() {
    const today = new Date().toDateString();
    const todaySummaries = summaries.filter(s => 
      new Date(s.timestamp).toDateString() === today
    );

    const highSignificance = todaySummaries.filter(s => s.significance === 'high');
    const mediumSignificance = todaySummaries.filter(s => s.significance === 'medium');
    const alerts = significantEvents.filter(s => 
      new Date(s.timestamp).toDateString() === today
    );

    return {
      date: today,
      totalTasks: todaySummaries.filter(s => s.type === 'task_completion').length,
      highSignificance: highSignificance.length,
      mediumSignificance: mediumSignificance.length,
      alerts: alerts.length,
      alertDetails: alerts
    };
  }

  /**
   * Get recent summaries
   */
  getRecentSummaries(limit = 10) {
    return summaries.slice(-limit).reverse();
  }

  /**
   * Get significant events
   */
  getSignificantEvents() {
    return significantEvents;
  }

  /**
   * Export all summaries (for backup/analysis)
   */
  exportAll() {
    return {
      exportedAt: new Date().toISOString(),
      totalSummaries: summaries.length,
      summaries: summaries
    };
  }
}

// Export
module.exports = HadesIntegration;

// CLI usage
if (require.main === module) {
  console.log('Hades Session Integration - Testing...\n');
  
  // Create standalone client for testing
  const zeusClient = require('./zeus-client');
  zeusClient.connect();
  
  const hades = new HadesIntegration(zeusClient);
  
  hades.on('hades:alert', (summary) => {
    console.log('\n📢 Alert received:', summary.digest);
  });

  console.log('Hades is running. Press Ctrl+C to stop.\n');
  
  // Handle shutdown
  process.on('SIGINT', () => {
    console.log('\n[Hades] Shutting down...');
    zeusClient.disconnect();
    process.exit(0);
  });
}
