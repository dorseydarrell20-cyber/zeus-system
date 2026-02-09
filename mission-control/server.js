const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const sqlite3 = require('better-sqlite3');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(process.cwd())));

// Path helpers
const DB_PATH = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_PATH, 'tasks.db');

// Ensure data directory exists
if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(DB_PATH, { recursive: true });
}

const db = new sqlite3(DB_FILE);
db.pragma('journal_mode = WAL');

// Initialize tables
db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'todo',
        priority INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME
    )
`);

// Migration: add missing columns if needed
try { db.exec(`ALTER TABLE tasks ADD COLUMN created_at TEXT`); } catch(e) {}
try { db.exec(`ALTER TABLE tasks ADD COLUMN updated_at TEXT`); } catch(e) {}
try { db.exec(`ALTER TABLE tasks ADD COLUMN completed_at TEXT`); } catch(e) {}

// Start server
db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'todo',
        priority INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME
    )
`);

// Helper to get all tasks
function getAllTasks() {
    return db.prepare('SELECT * FROM tasks ORDER BY priority DESC, created_at DESC').all();
}

// API Routes
app.get('/api/tasks', (req, res) => {
    try {
        const tasks = getAllTasks();
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/tasks', (req, res) => {
    try {
        const { title, description, status = 'todo', priority = 0 } = req.body;
        const stmt = db.prepare('INSERT INTO tasks (title, description, status, priority) VALUES (?, ?, ?, ?)');
        const result = stmt.run(title, description, status, priority);
        res.json({ id: result.lastInsertRowid, title, description, status, priority });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/tasks/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority } = req.body;
        
        const updates = [];
        const values = [];
        
        if (title !== undefined) { updates.push('title = ?'); values.push(title); }
        if (description !== undefined) { updates.push('description = ?'); values.push(description); }
        if (status !== undefined) { 
            updates.push('status = ?'); 
            values.push(status);
            updates.push('updated_at = CURRENT_TIMESTAMP');
            if (status === 'done') {
                updates.push('completed_at = CURRENT_TIMESTAMP');
            }
        }
        if (priority !== undefined) { updates.push('priority = ?'); values.push(priority); }
        
        values.push(id);
        
        const stmt = db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`);
        stmt.run(...values);
        
        res.json({ id, ...req.body });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/tasks/:id', (req, res) => {
    try {
        const { id } = req.params;
        db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get cron jobs from OpenClaw config
app.get('/api/cron-jobs', (req, res) => {
    try {
        // Try multiple possible locations
        const possiblePaths = [
            path.join(process.env.APPDATA || '', '.openclaw/cron/jobs.json'),
            path.join(process.env.HOME || '', '.openclaw/cron/jobs.json'),
            'C:\\Users\\Zeus2\\.openclaw\\cron\\jobs.json',
            '/home/zeus1/.openclaw/cron/jobs.json'
        ];
        
        let cronPath = null;
        for (const p of possiblePaths) {
            if (fs.existsSync(p)) {
                cronPath = p;
                break;
            }
        }
        
        if (cronPath && fs.existsSync(cronPath)) {
            const data = JSON.parse(fs.readFileSync(cronPath, 'utf-8'));
            const jobs = data.jobs || [];
            // Deduplicate by name and normalize
            const uniqueJobs = {};
            jobs.forEach(job => {
                const name = job.name || 'Unknown';
                if (!uniqueJobs[name] || new Date(job.createdAtMs) > new Date(uniqueJobs[name].createdAtMs)) {
                    uniqueJobs[name] = job;
                }
            });
            res.json(Object.values(uniqueJobs));
        } else {
            res.json([]); // Return empty array instead of error
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Briefs API - reads from zeus/briefs/
app.get('/api/briefs', (req, res) => {
    try {
        const briefsPath = 'C:/Users/Zeus2/zeus/briefs';
        const briefs = [];
        
        if (fs.existsSync(briefsPath)) {
            const files = fs.readdirSync(briefsPath).filter(f => f.endsWith('.md'));
            files.forEach(file => {
                const filePath = path.join(briefsPath, file);
                const content = fs.readFileSync(filePath, 'utf-8');
                const date = file.replace('DAILY_BRIEF_', '').replace('.md', '');
                const preview = content.replace(/[#*`]/g, '').substring(0, 100);
                briefs.push({
                    date,
                    title: `Brief - ${date}`,
                    path: filePath,
                    preview: preview + '...'
                });
            });
        }
        
        res.json(briefs.sort((a, b) => b.date.localeCompare(a.date)));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/briefs/:date', (req, res) => {
    try {
        const { date } = req.params;
        const briefsPath = 'C:/Users/Zeus2/zeus/briefs';
        const filePath = path.join(briefsPath, `DAILY_BRIEF_${date}.md`);
        
        if (fs.existsSync(filePath)) {
            const content = fs.readFileSync(filePath, 'utf-8');
            res.json({ date, title: `Brief - ${date}`, content });
        } else {
            res.status(404).json({ error: 'Brief not found' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// CFO API - Personal CFO data
app.get('/api/cfo', (req, res) => {
    try {
        const cfoPath = path.join(process.cwd(), 'personal-cfo-data.json');
        
        if (fs.existsSync(cfoPath)) {
            const data = JSON.parse(fs.readFileSync(cfoPath, 'utf-8'));
            const currentMonth = new Date().toISOString().slice(0, 7);
            const monthTransactions = data.transactions.filter(t => t.month === currentMonth);
            
            const totalIncome = monthTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
            
            const totalExpenses = monthTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);
            
            const netCashFlow = totalIncome - totalExpenses;
            const budgetRemaining = data.monthlyBudget - totalExpenses;
            const budgetUsedPercent = (totalExpenses / data.monthlyBudget) * 100;
            const avgDailyBurn = totalExpenses / Math.max(1, new Date().getDate());
            const runwayDays = avgDailyBurn > 0 ? Math.floor(budgetRemaining / avgDailyBurn) : 999;
            
            res.json({
                totalIncome,
                totalExpenses,
                netCashFlow,
                budget: data.monthlyBudget,
                budgetRemaining,
                budgetUsedPercent,
                avgDailyBurn,
                runwayDays,
                transactionCount: monthTransactions.length,
                recentTransactions: monthTransactions.slice(-10).reverse()
            });
        } else {
            res.json({
                totalIncome: 0,
                totalExpenses: 0,
                netCashFlow: 0,
                budget: 2000,
                budgetRemaining: 2000,
                budgetUsedPercent: 0,
                avgDailyBurn: 0,
                runwayDays: 0,
                transactionCount: 0,
                recentTransactions: []
            });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add transaction to CFO data
app.post('/api/cfo/transaction', (req, res) => {
    try {
        const { description, amount, type, category } = req.body;
        
        if (!description || !amount || !type) {
            return res.status(400).json({ error: 'Missing required fields: description, amount, type' });
        }

        const cfoPath = path.join(process.cwd(), 'personal-cfo-data.json');
        let data = { transactions: [], budgets: {}, monthlyBudget: 2000 };
        
        if (fs.existsSync(cfoPath)) {
            data = JSON.parse(fs.readFileSync(cfoPath, 'utf-8'));
        }

        const now = new Date();
        const transaction = {
            id: Math.random().toString(36).substring(2, 10),
            description,
            amount: parseFloat(amount),
            type, // 'income' or 'expense'
            category: category || 'Uncategorized',
            date: now.toISOString(),
            month: now.toISOString().slice(0, 7)
        };

        data.transactions.push(transaction);
        data.lastUpdated = now.toISOString();

        fs.writeFileSync(cfoPath, JSON.stringify(data, null, 2));

        res.json({ success: true, transaction });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`
🚀 Mission Control API Server Running
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Local:   http://localhost:${PORT}
📦 Tasks:   ${DB_FILE}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
});
