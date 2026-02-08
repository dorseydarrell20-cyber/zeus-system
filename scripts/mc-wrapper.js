#!/usr/bin/env node
/**
 * MISSION CONTROL WRAPPER
 * 
 * Wraps cron job scripts to provide visibility in Mission Control.
 * Usage: node scripts/mc-wrapper.js <script-name> <task-title>
 * 
 * Also accepts input via stdin for cron-triggered execution:
 * echo "opportunity-sniper.js Opportunity Sniper" | node scripts/mc-wrapper.js
 */

import { spawn } from 'child_process';
import http from 'http';
import readline from 'readline';

const MC_HOST = 'localhost';
const MC_PORT = 3000;

// Helper to make HTTP requests
function request(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: MC_HOST,
            port: MC_PORT,
            path: path,
            method: method,
            headers: { 'Content-Type': 'application/json' }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try { resolve(JSON.parse(body)); } 
                catch { resolve(body); }
            });
        });

        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

// Create task in Mission Control
async function createTask(title) {
    try {
        const result = await request('POST', '/api/tasks', {
            title: `[CRON] ${title}`,
            description: `Automated task triggered at ${new Date().toLocaleString()}`,
            status: 'in_progress',
            priority: 1
        });
        console.log(`📋 Created Mission Control task #${result.id}`);
        return result.id;
    } catch (error) {
        console.warn('⚠️ Could not create Mission Control task:', error.message);
        return null;
    }
}

// Update task status
async function updateTask(taskId, status, output = '') {
    if (!taskId) return;
    try {
        await request('PUT', `/api/tasks/${taskId}`, {
            status: status,
            description: `Completed at ${new Date().toLocaleString()}. Output: ${output.substring(0, 200)}`
        });
        console.log(`✅ Updated task #${taskId} to ${status}`);
    } catch (error) {
        console.warn('⚠️ Could not update Mission Control task:', error.message);
    }
}

// Run the actual script
function runScript(scriptName) {
    return new Promise((resolve, reject) => {
        const scriptPath = `scripts/${scriptName}`;
        console.log(`🚀 Running: node ${scriptPath}`);

        const child = spawn('node', [scriptPath], { cwd: process.cwd() });
        let stdout = '';
        let stderr = '';

        child.stdout.on('data', data => {
            stdout += data.toString();
            process.stdout.write(data);
        });

        child.stderr.on('data', data => {
            stderr += data.toString();
            process.stderr.write(data);
        });

        child.on('close', code => {
            if (code === 0) resolve(stdout);
            else reject(new Error(`Exit code ${code}: ${stderr}`));
        });

        child.on('error', err => reject(err));
    });
}

// Main wrapper execution
async function runWrapper(scriptName, taskTitle) {
    if (!scriptName) {
        console.error('Usage: node mc-wrapper.js <script-name> <task-title>');
        process.exit(1);
    }

    const taskId = await createTask(taskTitle);
    
    try {
        await runScript(scriptName);
        await updateTask(taskId, 'done', 'Completed successfully');
        console.log(`✅ ${scriptName} completed successfully`);
    } catch (error) {
        await updateTask(taskId, 'stuck', error.message);
        console.error(`❌ ${scriptName} failed:`, error.message);
        process.exit(1);
    }
}

// Parse arguments
const SCRIPT_NAME = process.argv[2];
const TASK_TITLE = process.argv[3] || (process.argv[2]?.replace('.js', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));

// If no args, try to read from stdin (cron-triggered mode)
if (!SCRIPT_NAME) {
    const rl = readline.createInterface({ input: process.stdin, terminal: false });
    rl.on('line', async (line) => {
        const parts = line.trim().split(' ');
        if (parts.length >= 2) {
            const script = parts[0];
            const title = parts.slice(1).join(' ').replace(/"/g, '').replace(/\b\w/g, l => l.toUpperCase());
            await runWrapper(script, title);
        }
    });
} else {
    runWrapper(SCRIPT_NAME, TASK_TITLE);
}
