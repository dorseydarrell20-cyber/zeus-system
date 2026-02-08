import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(express.json());
app.use(express.static(__dirname));

const STORAGE_FILE = path.join(__dirname, 'storage.json');
const LOG_FILE = path.join(__dirname, 'processing.log');

// Initialize storage
function loadStorage() {
    if (fs.existsSync(STORAGE_FILE)) {
        return JSON.parse(fs.readFileSync(STORAGE_FILE, 'utf-8'));
    }
    return { items: [], archive: [] };
}

function saveStorage(data) {
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(data, null, 2));
}

// Logging
function log(url, action, details = {}) {
    const entry = {
        timestamp: new Date().toISOString(),
        url,
        action,
        ...details
    };
    fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n');
}

// API Routes

// Get all items
app.get('/api/items', (req, res) => {
    const storage = loadStorage();
    res.json(storage.items);
});

// Get single item
app.get('/api/items/:id', (req, res) => {
    const storage = loadStorage();
    const item = storage.items.find(i => i.id === req.params.id) || storage.archive.find(i => i.id === req.params.id);
    if (item) {
        res.json(item);
    } else {
        res.status(404).json({ error: 'Item not found' });
    }
});

// Add new item to inbox
app.post('/api/items', (req, res) => {
    const { url, intent, note, outputType } = req.body;
    const storage = loadStorage();
    
    const item = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        url,
        intent: intent || 'General',
        note: note || '',
        outputType: outputType || 'summary',
        status: 'inbox',
        createdAt: new Date().toISOString(),
        processedAt: null,
        result: null,
        cost: null,
        model: null
    };
    
    storage.items.push(item);
    saveStorage(storage);
    log(url, 'added_to_inbox', { id: item.id, intent });
    
    res.json(item);
});

// Update item status
app.put('/api/items/:id/status', (req, res) => {
    const { status } = req.body;
    const storage = loadStorage();
    const item = storage.items.find(i => i.id === req.params.id);
    
    if (item) {
        item.status = status;
        if (status === 'processing') {
            item.processingStarted = new Date().toISOString();
        }
        if (status === 'processed') {
            item.processedAt = new Date().toISOString();
        }
        saveStorage(storage);
        res.json(item);
    } else {
        res.status(404).json({ error: 'Item not found' });
    }
});

// Process item (mock - will be enhanced with actual processing)
app.post('/api/items/:id/process', async (req, res) => {
    const storage = loadStorage();
    const item = storage.items.find(i => i.id === req.params.id);
    
    if (!item) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    item.status = 'processing';
    item.processingStarted = new Date().toISOString();
    saveStorage(storage);
    
    // Simulate processing - in production, this would fetch transcript and use LLM
    // For now, create a mock result based on intent
    
    const mockResults = {
        'Revenue': {
            summary: 'Key insights about revenue generation strategies.',
            applyToDarrell: [
                'Identify 3 potential clients from this content',
                'Draft outreach template mentioning these tactics',
                'Set up call with 1 warm lead this week'
            ],
            relevanceScore: 8,
            impactRating: 'High',
            extractedNotes: 'Strong focus on automation and scaling.'
        },
        'Music': {
            summary: 'Production techniques and creative workflow insights.',
            applyToDarrell: [
                'Try the drum pattern mentioned in verse 2',
                'Experiment with the chord progression style',
                'Schedule 1-hour practice session this week'
            ],
            relevanceScore: 9,
            impactRating: 'High',
            extractedNotes: 'Great techniques for trap/hip-hop production.'
        },
        'Automation': {
            summary: 'Tools and methods for workflow automation.',
            applyToDarrell: [
                'Research mentioned automation tools',
                'Create prototype of described workflow',
                'Test with one real use case'
            ],
            relevanceScore: 7,
            impactRating: 'Medium',
            extractedNotes: 'Focuses on n8n and AI agents.'
        },
        'Learning': {
            summary: 'Educational content on AI and technology.',
            applyToDarrell: [
                'Take notes on key concepts',
                'Create flashcards for retention',
                'Share with parents for their learning'
            ],
            relevanceScore: 6,
            impactRating: 'Medium',
            extractedNotes: 'Beginner-friendly explanations.'
        }
    };
    
    const defaultResult = {
        summary: 'Content processed and analyzed.',
        applyToDarrell: [
            'Review this content in context of current goals',
            'Identify one actionable insight',
            'Schedule follow-up exploration'
        ],
        relevanceScore: 5,
        impactRating: 'Medium',
        extractedNotes: ''
    };
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    item.result = mockResults[item.intent] || defaultResult;
    item.status = 'processed';
    item.processedAt = new Date().toISOString();
    item.model = 'mock-v1'; // Would be 'gpt-4o' etc in production
    item.cost = 0.05; // Mock cost
    
    saveStorage(storage);
    log(item.url, 'processed', { id: item.id, intent: item.intent, model: item.model, cost: item.cost });
    
    res.json(item);
});

// Archive item
app.post('/api/items/:id/archive', (req, res) => {
    const storage = loadStorage();
    const itemIndex = storage.items.findIndex(i => i.id === req.params.id);
    
    if (itemIndex === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    const [item] = storage.items.splice(itemIndex, 1);
    item.archivedAt = new Date().toISOString();
    storage.archive.unshift(item);
    saveStorage(storage);
    log(item.url, 'archived', { id: item.id });
    
    res.json(item);
});

// Get archive
app.get('/api/archive', (req, res) => {
    const storage = loadStorage();
    res.json(storage.archive);
});

// Get processing log
app.get('/api/logs', (req, res) => {
    if (fs.existsSync(LOG_FILE)) {
        const logs = fs.readFileSync(LOG_FILE, 'utf-8').split('\n')
            .filter(l => l.trim())
            .map(l => JSON.parse(l))
            .reverse();
        res.json(logs);
    } else {
        res.json([]);
    }
});

// Export actions to Mission Control format
app.get('/api/items/:id/export', (req, res) => {
    const storage = loadStorage();
    const item = storage.items.find(i => i.id === req.params.id) || storage.archive.find(i => i.id === req.params.id);
    
    if (!item || !item.result) {
        return res.status(404).json({ error: 'Item not found or not processed' });
    }
    
    const exportData = {
        title: `${item.intent} - ${new Date(item.createdAt).toLocaleDateString()}`,
        description: `${item.result.summary}\n\nRelevance: ${item.result.relevanceScore}/10\nImpact: ${item.result.impactRating}\n\n${item.result.applyToDarrell.map((a, i) => `${i+1}. ${a}`).join('\n')}`,
        tags: [item.intent, 'signal-inbox'],
        sourceUrl: item.url,
        processedAt: item.processedAt
    };
    
    res.json(exportData);
});

// Serve main pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/item/:id', (req, res) => res.sendFile(path.join(__dirname, 'item.html')));
app.get('/archive', (req, res) => res.sendFile(path.join(__dirname, 'archive.html')));

app.listen(PORT, () => {
    console.log(`
📥 Signal Inbox API Running
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Local:   http://localhost:${PORT}
📦 Storage: ${STORAGE_FILE}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
});
