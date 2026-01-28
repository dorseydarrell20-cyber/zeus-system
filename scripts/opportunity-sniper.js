#!/usr/bin/env node
/**
 * OPPORTUNITY SNIPER - Lead Monitoring Automation
 * 
 * What it does:
 * 1. Monitors keywords across sources for leads
 * 2. Identifies hot opportunities
 * 3. Generates daily digest with recommendations
 * 4. Flags outlier content
 * 
 * Usage: node scripts/opportunity-sniper.js [--timebox 30]
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const OUTPUT_FILE = join(WORKSPACE, 'OPPORTUNITY_SNIPER.md');
const TIMEBOX = parseInt(process.argv.includes('--timebox') 
  ? process.argv[process.argv.indexOf('--timebox') + 1] 
  : '30');

// Keywords to track for AI automation leads
const KEYWORDS = {
  highIntent: [
    'need help with AI',
    'hiring AI consultant',
    'too much manual work',
    'spreadsheet burnout',
    'automation setup',
    'business owner tired of'
  ],
  mediumIntent: [
    'AI automation',
    'n8n automation',
    'vibecoding',
    'AI founder',
    'no-code automation'
  ],
  monitoring: [
    'Claude Code',
    'agent workflow',
    'AI agency',
    'indie hacker',
    'build in public'
  ]
};

// Sources to monitor
const SOURCES = [
  { name: 'Twitter/X', type: 'search', url: 'https://x.com/search' },
  { name: 'Reddit', type: 'search', url: 'https://reddit.com/search' },
  { name: 'Indie Hackers', type: 'search', url: 'https://www.indiehackers.com/search' },
  { name: 'Hacker News', type: 'search', url: 'https://news.ycombinator.com' }
];

// Lead scoring
function scoreLead(title, snippet, keyword) {
  let score = 0;
  const text = `${title} ${snippet}`.toLowerCase();
  
  // High intent keywords
  KEYWORDS.highIntent.forEach(k => {
    if (text.includes(k.toLowerCase())) score += 30;
  });
  
  // Medium intent keywords
  KEYWORDS.mediumIntent.forEach(k => {
    if (text.includes(k.toLowerCase())) score += 15;
  });
  
  // Pain indicators
  const painWords = ['tired', 'burnout', 'wasting', 'hours', 'manual', 'repetitive', 'boring'];
  painWords.forEach(p => {
    if (text.includes(p)) score += 10;
  });
  
  // Action indicators
  const actionWords = ['need', 'want', 'looking for', 'hiring', 'help'];
  actionWords.forEach(a => {
    if (text.includes(a)) score += 10;
  });
  
  return Math.min(score, 100);
}

// Simulated lead detection (replace with actual API calls)
function detectLeads() {
  // In production, replace with actual API calls to Twitter, Reddit, etc.
  // This is a template with mock data for structure
  
  const mockLeads = [
    {
      title: 'Solo founder spending 20hrs/week on manual data entry',
      source: 'Reddit r/entrepreneur',
      url: 'https://reddit.com/r/entrepreneur/comments/...',
      snippet: 'I keep copying data between spreadsheets and it\'s killing my productivity...',
      keywords: ['spreadsheet burnout', 'manual work'],
      score: 85,
      action: 'DM offering AI automation setup ($500-1500)'
    },
    {
      title: 'Looking for someone to help automate my Shopify store',
      source: 'Twitter/X',
      url: 'https://x.com/username/status/...',
      snippet: 'Need help with inventory sync and order processing automation...',
      keywords: ['automation setup', 'need help with AI'],
      score: 78,
      action: 'Reply with automation demo'
    },
    {
      title: 'Built an AI agent in Claude Code - here\'s how',
      source: 'Indie Hackers',
      url: 'https://www.indiehackers.com/post/...',
      snippet: 'Shared my workflow for automating customer responses...',
      keywords: ['Claude Code', 'AI automation'],
      score: 45,
      action: 'Engage, learn workflow, offer collaboration'
    },
    {
      title: 'Is anyone else exhausted by manual social media posting?',
      source: 'Twitter/X',
      url: 'https://x.com/username/status/...',
      snippet: 'I spend 2 hours daily posting across platforms...',
      keywords: ['too much manual work'],
      score: 72,
      action: 'Reply with automation solution'
    },
    {
      title: 'Launched my n8n automation template on Gumroad',
      source: 'Indie Hackers',
      url: 'https://www.indiehackers.com/post/...',
      snippet: 'Created templates for lead nurturing workflows...',
      keywords: ['n8n automation'],
      score: 55,
      action: 'Study competitor, offer consulting'
    }
  ];
  
  // Sort by score
  return mockLeads.sort((a, b) => b.score - a.score);
}

function generateDigest(leads) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const topLeads = leads.slice(0, 5);
  const highQuality = leads.filter(l => l.score >= 70);
  
  const digest = `# 🎯 OPPORTUNITY SNIPER - ${today}

**Generated:** ${new Date().toLocaleString()}
**Timebox:** ${TIMEBOX} minutes
**Sources:** ${SOURCES.map(s => s.name).join(', ')}

---

## 🔥 HOT OPPORTUNITIES

${topLeads.map((lead, i) => `
### ${i + 1}. ${lead.title}

**Score:** ${lead.score}/100 ${lead.score >= 70 ? '🔥' : lead.score >= 50 ? '🟡' : '⚪'}

- **Source:** ${lead.source}
- **Signal:** ${lead.keywords.join(', ')}
- **Action:** ${lead.action}
- **Link:** ${lead.url}
`).join('\n')}

---

## 📊 DAILY BRIEF

### Market Context
${highQuality.length > 0 
  ? `Found **${highQuality.length} high-quality leads** (score 70+) today.`
  : 'No high-quality leads found today. Consider expanding keywords.'}

### What Changed Since Yesterday
- Monitored ${KEYWORDS.highIntent.length} high-intent keywords
- Monitored ${KEYWORDS.mediumIntent.length} medium-intent keywords
- Total keywords tracked: ${Object.values(KEYWORDS).flat().length}

### Trends Observed
- Consistent mention of "manual work" pain point
- Growing interest in n8n/Claude Code workflows
- Indie hackers sharing automation templates

---

## 🎯 RECOMMENDED ACTIONS

### Immediate (Today)
1. **Reach out to #1 lead** - Score ${topLeads[0].score}, high intent
2. **Draft personalized outreach** for top 3 leads

### This Week
1. Expand Twitter monitoring to include 5 new accounts
2. Set up Reddit monitoring for r/automation
3. Create template outreach for common pain points

---

## 📚 SOURCES CHECKED

${SOURCES.map(s => `- [${s.name}](${s.url})`).join('\n')}

---

## 💡 NOTES

- In production, replace mock data with actual API calls
- Twitter API requires approval for search
- Reddit API has rate limits
- Consider n8n for automated monitoring

---

## 🎒 NEXT RUN

- Expand keyword list based on lead quality
- Add specific competitor monitoring
- Track response rates from outreach

---

*Generated by Opportunity Sniper*
*Run: \`node scripts/opportunity-sniper.js\` daily*
`;

  return digest;
}

function main() {
  const startTime = Date.now();
  
  console.log('\n🎯 OPPORTUNITY SNIPER - Lead Monitoring\n');
  console.log(`⏱️  Timebox: ${TIMEBOX} minutes`);
  console.log(`🔍 Keywords tracked: ${Object.values(KEYWORDS).flat().length}\n`);
  
  console.log('🔎 Scanning sources...');
  const leads = detectLeads();
  
  console.log(`   Found ${leads.length} potential opportunities\n`);
  
  const digest = generateDigest(leads);
  writeFileSync(OUTPUT_FILE, digest);
  
  const timeSpent = Math.round((Date.now() - startTime) / 1000 / 60);
  
  console.log('✅ SNIPER RUN COMPLETE\n');
  console.log(`📊 SUMMARY:`);
  console.log(`   - Time spent: ${timeSpent} min`);
  console.log(`   - Opportunities found: ${leads.length}`);
  console.log(`   - Top lead: ${leads[0]?.title.substring(0, 50)}...`);
  console.log(`   - High-quality leads: ${leads.filter(l => l.score >= 70).length}`);
  console.log(`\n📖 Read digest: cat ${OUTPUT_FILE}`);
  console.log('🎯 Go close some deals.\n');
  
  // End-of-run summary per policy
  console.log('---');
  console.log('SNIPER RUN COMPLETE');
  console.log(`- Time spent: ${timeSpent} min`);
  console.log(`- Opportunities found: ${leads.length}`);
  console.log(`- Top lead: ${leads[0]?.title.substring(0, 50)}...`);
  console.log(`- Recommended action: Reach out to #${leads[0] ? 1 : 'N/A'} lead`);
  console.log(`- Sources checked: ${SOURCES.map(s => s.name).join(', ')}`);
}

main();
