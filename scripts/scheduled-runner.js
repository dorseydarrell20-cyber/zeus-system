/**
 * Scheduled Task Runner
 * Background automation agent that runs scheduled scripts using node-cron
 * 
 * Start with: node scripts/scheduled-runner.js
 */

import cron from 'node-cron';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration - fix: properly resolve workspace from scheduled-runner.js location
const SCRIPT_DIR = __dirname; // scripts folder
const WORKSPACE_DIR = path.dirname(SCRIPT_DIR); // clawd root
const LOG_DIR = path.join(WORKSPACE_DIR, 'logs');
const LOG_FILE = path.join(LOG_DIR, 'scheduled-runner.log');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

// Logger utility
function log(message, level = 'INFO') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level}] ${message}\n`;
    
    // Console output
    console.log(logMessage.trim());
    
    // File output
    fs.appendFileSync(LOG_FILE, logMessage);
}

function logError(message, error = '') {
    log(`${message}\n${error?.stack || error || ''}`, 'ERROR');
}

// Script execution helper
function runScript(scriptName) {
    const scriptPath = path.join(WORKSPACE_DIR, scriptName);
    
    return new Promise((resolve) => {
        log(`Starting execution: ${scriptName}`);
        
        const child = spawn('node', [scriptPath], {
            cwd: WORKSPACE_DIR,
            stdio: ['ignore', 'pipe', 'pipe'],
            env: { ...process.env, NODE_ENV: 'production' }
        });

        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (data) => {
            const text = data.toString();
            stdout += text;
            process.stdout.write(text);
        });

        child.stderr.on('data', (data) => {
            const text = data.toString();
            stderr += text;
            process.stderr.write(text);
        });

        child.on('error', (error) => {
            logError(`Failed to start ${scriptName}`, error);
            resolve({ success: false, error: error.message });
        });

        child.on('close', (code) => {
            if (code === 0) {
                log(`Completed successfully: ${scriptName} (exit code: ${code})`);
                resolve({ success: true, code });
            } else {
                logError(`Failed: ${scriptName} (exit code: ${code})`, stderr);
                resolve({ success: false, code, stderr });
            }
        });

        // Timeout after 30 minutes
        setTimeout(() => {
            child.kill('SIGTERM');
            log(`Timeout: ${scriptName} was killed after 30 minutes`);
            resolve({ success: false, error: 'Timeout' });
        }, 30 * 60 * 1000);
    });
}

// Scheduled jobs configuration
const jobs = [
    {
        name: 'opportunity-sniper',
        schedule: '0 6 * * *', // 6 AM daily
        script: 'scripts/opportunity-sniper.js',
        description: '6 AM daily: Opportunity sniper'
    },
    {
        name: 'daily-brief',
        schedule: '0 7 * * *', // 7 AM daily
        script: 'scripts/daily-brief.js',
        description: '7 AM daily: Daily brief'
    },
    {
        name: 'revenue-autopilot',
        schedule: '0 8 * * 1,3,5', // 8 AM Mon/Wed/Fri
        script: 'scripts/revenue-autopilot.js',
        description: '8 AM Mon/Wed/Fri: Revenue autopilot'
    },
    {
        name: 'loop-closer',
        schedule: '0 20 * * *', // 8 PM daily
        script: 'scripts/loop-closer.js',
        description: '8 PM daily: Loop closer'
    },
    {
        name: 'evening-wrapup',
        schedule: '0 21 * * *', // 9 PM daily
        script: 'scripts/evening-wrapup.js',
        description: '9 PM daily: Evening wrapup'
    },
    {
        name: 'autopilot',
        schedule: '0 22 * * *', // 10 PM daily
        script: 'scripts/autopilot.js',
        description: '10 PM daily: Autopilot'
    },
    {
        name: 'weekly-review',
        schedule: '0 18 * * 0', // 6 PM Sunday
        script: 'scripts/weekly-review.js',
        description: '6 PM Sunday: Weekly review'
    },
    {
        name: 'music-prep',
        schedule: '0 18 * * 2', // 6 PM Tuesday
        script: 'scripts/music-prep.js',
        description: '6 PM Tuesday: Music prep'
    },
    {
        name: 'night-shift',
        schedule: '0 3 * * *', // 3 AM daily
        script: 'scripts/night-shift.py',
        description: '3 AM daily: Night shift builds'
    }
];

// Active scheduled tasks
const activeTasks = [];

// Initialize all scheduled jobs
function initializeScheduler() {
    log('='.repeat(60));
    log('Scheduled Task Runner Started');
    log(`Workspace: ${WORKSPACE_DIR}`);
    log(`Log file: ${LOG_FILE}`);
    log(`Node version: ${process.version}`);
    log(`Platform: ${os.platform()} ${os.arch()}`);
    log('='.repeat(60));
    
    jobs.forEach(job => {
        if (cron.validate(job.schedule)) {
            const task = cron.schedule(job.schedule, async () => {
                log(`--- Triggered: ${job.description} ---`);
                await runScript(job.script);
                log(`--- Finished: ${job.description} ---`);
            }, {
                scheduled: true,
                timezone: 'America/Guatemala' // Guatemala timezone
            });
            
            activeTasks.push({ ...job, task });
            log(`Scheduled: ${job.description} (${job.schedule})`);
        } else {
            log(`Invalid cron schedule: ${job.schedule} for ${job.name}`, 'ERROR');
        }
    });
    
    log(`\nAll ${activeTasks.length} scheduled jobs initialized`);
    log('Waiting for scheduled execution times...\n');
}

// Graceful shutdown
function shutdown(signal) {
    log(`Received ${signal}. Shutting down gracefully...`);
    
    activeTasks.forEach(({ name, task }) => {
        task.stop();
        log(`Stopped: ${name}`);
    });
    
    log('All tasks stopped. Exiting.');
    process.exit(0);
}

// Handle process signals
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('uncaughtException', (error) => {
    logError('Uncaught exception', error);
    shutdown('uncaughtException');
});
process.on('unhandledRejection', (reason) => {
    logError('Unhandled rejection', reason);
});

// Start the scheduler
initializeScheduler();

// Keep the process running
log('Scheduler is running. Press Ctrl+C to stop.');
