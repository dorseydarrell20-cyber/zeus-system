/**
 * Notion MCP Server - Task Sync Integration
 * 
 * MCP (Model Context Protocol) server for syncing tasks with Notion
 * Provides safe, dry-run capable task creation and management
 * 
 * @version 1.0.0
 * @author Zeus (Night Shift Sprint 3)
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Configuration
const CONFIG = {
    // Notion API Configuration
    notion: {
        apiKey: process.env.NOTION_API_KEY || '',
        databaseId: process.env.NOTION_DATABASE_ID || '',
        apiVersion: '2022-06-28',
        baseUrl: 'https://api.notion.com/v1'
    },
    
    // Safety features
    safety: {
        dryRun: process.env.NOTION_DRY_RUN === 'true',
        confirmCreate: true,
        maxRetries: 3,
        rateLimitDelay: 500 // ms between requests
    },
    
    // Local state
    stateFile: path.join(process.cwd(), 'notion-sync-state.json'),
    logFile: path.join(process.cwd(), 'notion-sync.log')
};

// Initialize state
function getState() {
    if (fs.existsSync(CONFIG.stateFile)) {
        return JSON.parse(fs.readFileSync(CONFIG.stateFile, 'utf-8'));
    }
    return {
        lastSync: null,
        syncedTasks: [],
        failedTasks: [],
        totalSynced: 0
    };
}

function saveState(state) {
    fs.writeFileSync(CONFIG.stateFile, JSON.stringify(state, null, 2));
}

function log(action, data, success = true) {
    const entry = {
        timestamp: new Date().toISOString(),
        action,
        success,
        data: sanitizeForLog(data)
    };
    console.log(`[Notion Sync] ${success ? '✅' : '❌'} ${action}`, data?.id || '');
    if (fs.existsSync(CONFIG.logFile)) {
        const logs = JSON.parse(fs.readFileSync(CONFIG.logFile, 'utf-8'));
        logs.push(entry);
        // Keep last 100 entries
        if (logs.length > 100) logs.shift();
        fs.writeFileSync(CONFIG.logFile, JSON.stringify(logs, null, 2));
    }
}

function sanitizeForLog(data) {
    if (!data) return null;
    // Remove sensitive data from logs
    const sanitized = { ...data };
    if (sanitized.apiKey) sanitized.apiKey = '***REDACTED***';
    if (sanitized.headers?.Authorization) sanitized.headers.Authorization = '***REDACTED***';
    return sanitized;
}

// Notion API helper
class NotionClient {
    constructor() {
        this.apiKey = CONFIG.notion.apiKey;
        this.databaseId = CONFIG.notion.databaseId;
        this.requestCount = 0;
        this.lastRequestTime = 0;
    }

    async request(endpoint, method = 'GET', body = null) {
        // Rate limiting
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;
        if (timeSinceLastRequest < CONFIG.safety.rateLimitDelay) {
            await new Promise(resolve => 
                setTimeout(resolve, CONFIG.safety.rateLimitDelay - timeSinceLastRequest)
            );
        }

        const headers = {
            'Authorization': `Bearer ${this.apiKey}`,
            'Notion-Version': CONFIG.notion.apiVersion,
            'Content-Type': 'application/json'
        };

        const url = `${CONFIG.notion.baseUrl}${endpoint}`;
        
        log('API Request', { method, endpoint, dryRun: CONFIG.safety.dryRun });

        if (CONFIG.safety.dryRun) {
            log('DRY RUN - No actual API call', { endpoint, method });
            return { 
                success: true, 
                dryRun: true, 
                response: body ? { properties: body } : {} 
            };
        }

        try {
            const response = await fetch(url, {
                method,
                headers,
                body: body ? JSON.stringify(body) : null
            });

            this.lastRequestTime = Date.now();
            this.requestCount++;

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || `HTTP ${response.status}`);
            }

            const data = await response.json();
            log('API Success', { endpoint, requestId: data.id });
            return { success: true, response: data };
        } catch (error) {
            log('API Error', { endpoint, error: error.message }, false);
            throw error;
        }
    }

    async createPage(properties) {
        const body = {
            parent: { database_id: this.databaseId },
            properties: this.formatProperties(properties)
        };
        return this.request('/pages', 'POST', body);
    }

    async queryDatabase(filter = null) {
        let endpoint = `/databases/${this.databaseId}/query`;
        let body = filter ? { filter } : {};
        return this.request(endpoint, 'POST', body);
    }

    formatProperties(task) {
        return {
            Name: {
                title: [{ text: { content: task.title } }]
            },
            Status: {
                select: {
                    name: task.status || 'Not Started'
                }
            },
            Priority: {
                select: {
                    name: task.priority || 'Medium'
                }
            },
            Description: {
                rich_text: task.description ? [{ text: { content: task.description } }] : []
            },
            'Timebox': {
                rich_text: task.timebox ? [{ text: { content: task.timebox } }] : []
            },
            'Source': {
                select: {
                    name: task.source || 'Mission Control'
                }
            },
            'Created At': {
                date: { start: new Date().toISOString() }
            }
        };
    }
}

// Create Express app
const app = express();
app.use(express.json());

// Initialize Notion client
const notion = new NotionClient();

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        dryRun: CONFIG.safety.dryRun,
        configured: !!(CONFIG.notion.apiKey && CONFIG.notion.databaseId),
        lastSync: getState().lastSync
    });
});

// Get sync status
app.get('/api/sync/status', (req, res) => {
    const state = getState();
    res.json({
        ...state,
        dryRun: CONFIG.safety.dryRun,
        configured: !!(CONFIG.notion.apiKey && CONFIG.notion.databaseId)
    });
});

// Preview task creation (dry-run)
app.post('/api/sync/preview', (req, res) => {
    const { title, description, priority, status, timebox, source } = req.body;
    
    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    const preview = {
        title,
        description: description || '',
        priority: priority || 'Medium',
        status: status || 'Not Started',
        timebox: timebox || 'Quick Win',
        source: source || 'Mission Control',
        dryRun: CONFIG.safety.dryRun
    };

    log('Preview Task', preview);

    res.json({
        success: true,
        preview,
        message: CONFIG.safety.dryRun 
            ? '🔍 Preview mode - Task will NOT be created in Notion'
            : '✅ Ready to create - Set NOTION_DRY_RUN=true to preview only'
    });
});

// Sync task to Notion
app.post('/api/sync/task', async (req, res) => {
    const { title, description, priority, status, timebox, source } = req.body;
    
    if (!title) {
        return res.status(400).json({ error: 'Title is required' });
    }

    const task = {
        title,
        description: description || '',
        priority: priority || 'Medium',
        status: status || 'Not Started',
        timebox: timebox || 'Quick Win',
        source: source || 'Mission Control'
    };

    log('Creating Task', task);

    try {
        if (!CONFIG.notion.apiKey || !CONFIG.notion.databaseId) {
            log('Not configured', { apiKey: !!CONFIG.notion.apiKey, databaseId: !!CONFIG.notion.databaseId }, false);
            return res.status(400).json({
                error: 'Notion not configured',
                message: 'Set NOTION_API_KEY and NOTION_DATABASE_ID environment variables',
                dryRun: CONFIG.safety.dryRun,
                preview: task
            });
        }

        if (CONFIG.safety.dryRun) {
            return res.json({
                success: true,
                dryRun: true,
                task,
                message: '🔍 Dry run - Task NOT created in Notion',
                instructions: [
                    '1. Set NOTION_DRY_RUN=false to enable real syncing',
                    '2. Ensure NOTION_API_KEY is set',
                    '3. Ensure NOTION_DATABASE_ID is set',
                    '4. Database must have: Name, Status, Priority, Description, Timebox, Source, Created At columns'
                ]
            });
        }

        const result = await notion.createPage(task);
        
        const state = getState();
        state.lastSync = new Date().toISOString();
        state.syncedTasks.push({
            id: result.response.id,
            title: task.title,
            syncedAt: state.lastSync
        });
        state.totalSynced = state.syncedTasks.length;
        saveState(state);

        res.json({
            success: true,
            task,
            notionId: result.response.id,
            url: result.response.url
        });

    } catch (error) {
        const state = getState();
        state.failedTasks.push({
            title: task.title,
            error: error.message,
            attemptedAt: new Date().toISOString()
        });
        saveState(state);

        res.status(500).json({
            success: false,
            error: error.message,
            task
        });
    }
});

// Bulk sync tasks
app.post('/api/sync/bulk', async (req, res) => {
    const { tasks } = req.body;
    
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
        return res.status(400).json({ error: 'Tasks array is required' });
    }

    const results = {
        total: tasks.length,
        success: 0,
        failed: 0,
        dryRun: CONFIG.safety.dryRun,
        tasks: []
    };

    log('Bulk Sync Starting', { count: tasks.length, dryRun: CONFIG.safety.dryRun });

    for (const task of tasks) {
        try {
            if (CONFIG.safety.dryRun) {
                results.tasks.push({
                    title: task.title,
                    status: 'preview',
                    message: 'Dry run - skipped'
                });
                results.success++;
                continue;
            }

            if (!CONFIG.notion.apiKey) {
                results.tasks.push({
                    title: task.title,
                    status: 'skipped',
                    reason: 'Notion not configured'
                });
                continue;
            }

            const result = await notion.createPage(task);
            results.tasks.push({
                title: task.title,
                status: 'synced',
                notionId: result.response.id
            });
            results.success++;
            
            // Small delay between bulk operations
            await new Promise(resolve => setTimeout(resolve, 200));
            
        } catch (error) {
            results.tasks.push({
                title: task.title,
                status: 'failed',
                error: error.message
            });
            results.failed++;
        }
    }

    const state = getState();
    state.lastSync = new Date().toISOString();
    state.totalSynced += results.success;
    saveState(state);

    log('Bulk Sync Complete', { success: results.success, failed: results.failed });

    res.json({
        ...results,
        message: CONFIG.safety.dryRun 
            ? `🔍 Preview: ${results.success} tasks would be synced`
            : `✅ Synced ${results.success} tasks, ${results.failed} failed`
    });
});

// Get sync history
app.get('/api/sync/history', (req, res) => {
    const state = getState();
    res.json({
        lastSync: state.lastSync,
        totalSynced: state.totalSynced,
        recentTasks: state.syncedTasks.slice(-20).reverse(),
        failedTasks: state.failedTasks.slice(-10).reverse()
    });
});

// Clear sync state (admin)
app.delete('/api/sync/state', (req, res) => {
    const state = {
        lastSync: null,
        syncedTasks: [],
        failedTasks: [],
        totalSynced: 0
    };
    saveState(state);
    log('State Cleared', {});
    res.json({ success: true, message: 'Sync state cleared' });
});

// Start server
.env.NOTconst PORT = processION_MCP_PORT || 3001;
app.listen(PORT, () => {
    console.log(`
🚀 Notion MCP Server (Night Shift Sprint 3)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Port: ${PORT}
🔐 Dry Run: ${CONFIG.safety.dryRun ? 'YES (safe mode)' : 'NO (live syncing)'}
📋 Configured: ${!!(CONFIG.notion.apiKey && CONFIG.notion.databaseId)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Endpoints:
  GET  /health                  - Health check
  GET  /api/sync/status         - Sync status
  GET  /api/sync/history        - Sync history
  POST /api/sync/preview        - Preview task (no create)
  POST /api/sync/task          - Create single task
  POST /api/sync/bulk          - Bulk create tasks
  DELETE /api/sync/state       - Clear sync state
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
});

module.exports = app;
