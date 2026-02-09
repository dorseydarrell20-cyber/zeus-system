#!/usr/bin/env node
/**
 * PERSONAL CFO - Spending Tracker & Budget分析
 * 
 * What it does:
 * 1. Tracks daily/weekly/monthly spending
 * 2. Categorizes expenses automatically
 * 3. Compares against budget thresholds
 * 4. Projects runway based on burn rate
 * 5. Alerts on overspending patterns
 * 
 * Usage: 
 *   node scripts/personal-cfo.js --add "Netflix $15.99 subscription"
 *   node scripts/personal-cfo.js --import transactions.csv
 *   node scripts/personal-cfo.js --report
 */

import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'fs';
import { join } from 'path';
import { createHash } from 'crypto';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const DATA_FILE = join(WORKSPACE, 'personal-cfo-data.json');
const REPORT_FILE = join(WORKSPACE, 'CFO_REPORT.md');

// Default monthly budget
const DEFAULT_MONTHLY_BUDGET = 2000;

// Category keywords
const CATEGORIES = {
  'Food & Dining': ['food', 'restaurant', 'grocery', 'doordash', 'uber eats', 'starbucks', 'coffee', 'lunch', 'dinner', 'breakfast'],
  'Housing': ['rent', 'mortgage', 'electric', 'water', 'gas', 'internet', 'utilities', 'apartment'],
  'Transportation': ['uber', 'lyft', 'gas', 'fuel', 'parking', 'car wash', 'auto', 'vehicle', 'toll'],
  'Entertainment': ['netflix', 'spotify', 'hulu', 'disney', 'movie', 'gaming', 'twitch', 'youtube', 'subscription'],
  'Shopping': ['amazon', 'ebay', 'clothing', 'shoes', 'electronics', 'apple', 'target', 'walmart'],
  'Health': ['gym', 'fitness', 'pharmacy', 'doctor', 'medical', 'dental', 'vision', 'therapy'],
  'Business': ['aws', 'github', 'openai', 'notion', 'subscription', 'software', 'hosting', 'domain', 'tools'],
  'Education': ['course', 'udemy', 'coursera', 'book', 'learning', 'tutorial', 'training'],
  'Personal Care': ['haircut', 'salon', 'spa', 'beauty', 'cosmetic'],
  'Travel': ['airline', 'hotel', 'airbnb', 'flight', 'vacation', 'trip'],
  'Transfer': ['transfer', 'venmo', 'cash app', 'paypal', 'zelle'],
  'Income': ['deposit', 'payroll', 'salary', 'revenue', 'income', 'payment received'],
  'Other': []
};

const CATEGORY_EMOJI = {
  'Food & Dining': '🍔',
  'Housing': '🏠',
  'Transportation': '🚗',
  'Entertainment': '🎬',
  'Shopping': '🛒',
  'Health': '🏥',
  'Business': '💼',
  'Education': '📚',
  'Personal Care': '💆',
  'Travel': '✈️',
  'Transfer': '↔️',
  'Income': '💰',
  'Other': '📦'
};

function loadData() {
  if (existsSync(DATA_FILE)) {
    return JSON.parse(readFileSync(DATA_FILE, 'utf-8'));
  }
  return {
    transactions: [],
    budgets: {},
    monthlyBudget: DEFAULT_MONTHLY_BUDGET,
    lastUpdated: null
  };
}

function saveData(data) {
  data.lastUpdated = new Date().toISOString();
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function categorizeDescription(desc) {
  const lowerDesc = desc.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORIES)) {
    if (category === 'Other' || category === 'Income') continue;
    for (const keyword of keywords) {
      if (lowerDesc.includes(keyword)) {
        return category;
      }
    }
  }
  return 'Other';
}

function parseAmount(amountStr) {
  const cleaned = amountStr.replace(/[$,]/g, '').trim();
  const amount = parseFloat(cleaned);
  if (isNaN(amount)) {
    throw new Error(`Invalid amount: ${amountStr}`);
  }
  return amount;
}

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7); // YYYY-MM
}

function getMonthName(monthStr) {
  const [year, month] = monthStr.split('-');
  const date = new Date(year, month - 1);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
}

function addTransaction(data, description, amount, isIncome = false, date = null) {
  const transaction = {
    id: createHash('sha256').update(Date.now() + description).digest('hex').slice(0, 8),
    description,
    amount: Math.abs(amount),
    type: isIncome ? 'income' : 'expense',
    category: isIncome ? 'Income' : categorizeDescription(description),
    date: date || new Date().toISOString(),
    month: (date || new Date()).toISOString().slice(0, 7)
  };
  
  data.transactions.push(transaction);
  saveData(data);
  return transaction;
}

function importCSV(data, filepath) {
  const content = readFileSync(filepath, 'utf-8');
  const lines = content.split('\n').slice(1); // Skip header
  
  let imported = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    const [date, description, amount] = line.split(',').map(s => s.trim().replace(/"/g, ''));
    if (date && description && amount) {
      try {
        const parsedAmount = parseAmount(amount);
        const isIncome = parsedAmount >= 0;
        addTransaction(data, description, parsedAmount, isIncome, date);
        imported++;
      } catch (e) {
        console.log(`⚠️  Skipping invalid line: ${line}`);
      }
    }
  }
  
  console.log(`✅ Imported ${imported} transactions`);
  return imported;
}

function generateReport(data) {
  const currentMonth = getCurrentMonth();
  const monthTransactions = data.transactions.filter(t => t.month === currentMonth);
  
  const totalIncome = monthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalExpenses = monthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const netCashFlow = totalIncome - totalExpenses;
  const budget = data.monthlyBudget;
  const budgetRemaining = budget - totalExpenses;
  const budgetUsedPercent = (totalExpenses / budget) * 100;
  
  // Category breakdown
  const categoryBreakdown = {};
  for (const t of monthTransactions.filter(t => t.type === 'expense')) {
    if (!categoryBreakdown[t.category]) {
      categoryBreakdown[t.category] = { total: 0, count: 0, items: [] };
    }
    categoryBreakdown[t.category].total += t.amount;
    categoryBreakdown[t.category].count += 1;
    categoryBreakdown[t.category].items.push(t.description);
  }
  
  // Sort categories by amount
  const sortedCategories = Object.entries(categoryBreakdown)
    .sort((a, b) => b[1].total - a[1].total);
  
  // Runway calculation
  const avgDailyBurn = totalExpenses / Math.max(1, new Date().getDate());
  const runwayDays = avgDailyBurn > 0 ? Math.floor(budgetRemaining / avgDailyBurn) : 999;
  
  const timestamp = new Date().toLocaleString();
  
  let report = `# 💰 PERSONAL CFO REPORT - ${getMonthName(currentMonth)}

**Generated:** ${timestamp}
**Month Budget:** $${budget.toLocaleString()}
**Budget Used:** ${budgetUsedPercent.toFixed(1)}%

---

## 📊 MONTHLY SUMMARY

| Metric | Amount | Status |
|--------|--------|--------|
| 💵 Total Income | +$${totalIncome.toLocaleString()} | 🟢 |
| 💸 Total Expenses | -$${totalExpenses.toLocaleString()} | ${totalExpenses > budget ? '🔴' : '🟢'} |
| 💰 Net Cash Flow | $${netCashFlow.toLocaleString()} | ${netCashFlow >= 0 ? '🟢' : '🔴'} |
| 📈 Budget Remaining | $${budgetRemaining.toLocaleString()} | ${budgetRemaining < 500 ? '🔴' : '🟢'} |
| 🔥 Daily Burn | $${avgDailyBurn.toFixed(2)} | ${avgDailyBurn > 100 ? '🔴' : '🟢'} |
| ⏱️ Runway | ${runwayDays} days | ${runwayDays < 15 ? '🔴' : runwayDays < 30 ? '🟡' : '🟢'} |

---

## 📁 SPENDING BY CATEGORY

${sortedCategories.map(([cat, data]) => {
  const emoji = CATEGORY_EMOJI[cat] || '📦';
  const percent = totalExpenses > 0 ? (data.total / totalExpenses * 100) : 0;
  const bar = '█'.repeat(Math.min(20, Math.ceil(percent / 5)));
  return `### ${emoji} ${cat}
- **Total:** $${data.total.toFixed(2)} (${percent.toFixed(1)}%)
- **Transactions:** ${data.count}
- **Breakdown:** ${data.items.slice(0, 3).join(', ')}${data.items.length > 3 ? '...' : ''}
`;
}).join('\n')}

---

## 🚨 ALERTS & INSIGHTS

${budgetUsedPercent > 90 ? `🔴 **BUDGET CRITICAL:** You've used ${budgetUsedPercent.toFixed(1)}% of your monthly budget with ${daysLeftInMonth()} days remaining!` : ''}
${budgetUsedPercent > 75 ? `🟡 **Budget Warning:** ${budgetUsedPercent.toFixed(1)}% used - consider cutting back.` : ''}
${netCashFlow < 0 ? `🔴 **Cash Flow Negative:** Expenses exceeded income by $${Math.abs(netCashFlow).toLocaleString()}` : ''}
${runwayDays < 15 ? `🔴 **Runway Critical:** Only ${runwayDays} days of runway remaining at current burn rate` : ''}
${sortedCategories[0] && sortedCategories[0][1].total > 500 ? `🟡 **Top Category:** ${sortedCategories[0][0]} is $${sortedCategories[0][1].total.toFixed(2)} - consider reviewing` : ''}

---

## 📅 TRANSACTION LOG

${monthTransactions.slice(-10).reverse().map(t => {
  const emoji = CATEGORY_EMOJI[t.category] || '📦';
  const date = new Date(t.date).toLocaleDateString();
  return `- ${date} ${emoji} ${t.description}: **$${t.amount.toFixed(2)}**`;
}).join('\n')}

---

## 🎯 ACTION ITEMS

${budgetRemaining < 0 ? '1. 🔴 Reduce spending immediately to stay under budget' : ''}
${budgetRemaining < 500 && budgetRemaining > 0 ? '1. 🟡 Budget tight - prioritize essential spending only' : ''}
${runwayDays < 30 ? `1. 🟡 Consider ways to increase income or reduce burn rate` : ''}
${totalExpenses > budget * 0.8 ? '1. 🟡 Review top spending categories for potential cuts' : ''}
${!sortedCategories.find(([c]) => c === 'Business') ? '1. 💼 Track business expenses separately for tax purposes' : ''}

---

## 💡 QUICK COMMANDS

\`\`\`bash
# Add a transaction
node scripts/personal-cfo.js --add "Netflix $15.99"

# Import from CSV (date,description,amount)
node scripts/personal-cfo.js --import transactions.csv

# View this report
cat CFO_REPORT.md

# Set monthly budget
node scripts/personal-cfo.js --budget 2500
\`\`\`

---

*Generated by Personal Ops Agent*
*Track every dollar. Build wealth.*
`;

  writeFileSync(REPORT_FILE, report);
  return report;
}

function daysLeftInMonth() {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return daysInMonth - now.getDate();
}

function showHelp() {
  console.log(`
💰 PERSONAL CFO - Spending Tracker

USAGE:
  node scripts/personal-cfo.js [OPTIONS]

OPTIONS:
  --add "Description $amount"  Add a transaction
  --import <file.csv>           Import from CSV (date,description,amount)
  --report                       Generate monthly report
  --budget <amount>              Set monthly budget
  --history                      Show recent transactions
  --help                         Show this help

EXAMPLES:
  node scripts/personal-cfo.js --add "Grocery shopping $125.50"
  node scripts/personal-cfo.js --add "Freelance payment +$1500"
  node scripts/personal-cfo.js --import march_transactions.csv
  node scripts/personal-cfo.js --report
  node scripts/personal-cfo.js --budget 3000

CSV FORMAT:
  date,description,amount
  2026-02-09,Netflix subscription,-15.99
  2026-02-08,Paycheck,+2500.00
`);
}

function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.length === 0) {
    showHelp();
    return;
  }
  
  const data = loadData();
  
  if (args.includes('--add')) {
    // Get the argument after --add (could be in quotes or not)
    let addArg = args[args.indexOf('--add') + 1];
    if (!addArg) {
      console.log('❌ Please provide a transaction: --add "Description $amount"');
      return;
    }
    
    // Parse description and amount from the argument
    // Try multiple patterns (with $, without $, with + for income)
    let match = addArg.match(/(.+?)\s+\$?([+\-]?[\d,]+\.?\d*)\s*$/);
    
    // If no match, try finding amount at the end
    if (!match) {
      const amountMatch = addArg.match(/[+\-]?[\d,]+\.?\d*$/);
      if (amountMatch) {
        const amountStr = amountMatch[0];
        const description = addArg.replace(amountStr, '').trim();
        const isIncome = amountStr.startsWith('+');
        const amount = parseAmount(amountStr);
        const transaction = addTransaction(data, description, amount, isIncome);
        console.log(`✅ Transaction added:`);
        console.log(`   ${transaction.date.slice(0, 10)} ${CATEGORY_EMOJI[transaction.category]} ${description}: $${amount.toFixed(2)}`);
        return;
      }
    } else {
      const [, description, amountStr] = match;
      const isIncome = amountStr.startsWith('+');
      const amount = parseAmount(amountStr);
      
      const transaction = addTransaction(data, description.trim(), amount, isIncome);
      console.log(`✅ Transaction added:`);
      console.log(`   ${transaction.date.slice(0, 10)} ${CATEGORY_EMOJI[transaction.category]} ${description}: $${amount.toFixed(2)}`);
    }
  } else if (args.includes('--import')) {
    const csvPath = args[args.indexOf('--import') + 1];
    if (!csvPath) {
      console.log('❌ Please provide CSV file: --import transactions.csv');
      return;
    }
    importCSV(data, csvPath);
  }
  else if (args.includes('--report')) {
    const report = generateReport(data);
    console.log(`\n✅ CFO Report generated: ${REPORT_FILE}\n`);
    console.log(report);
  }
  else if (args.includes('--budget')) {
    const budgetArg = args[args.indexOf('--budget') + 1];
    if (!budgetArg) {
      console.log(`Current monthly budget: $${data.monthlyBudget}`);
      return;
    }
    data.monthlyBudget = parseAmount(budgetArg);
    saveData(data);
    console.log(`✅ Monthly budget set to: $${data.monthlyBudget}`);
  }
  else if (args.includes('--history')) {
    const transactions = data.transactions.slice(-20).reverse();
    console.log('\n📜 Recent Transactions:\n');
    transactions.forEach(t => {
      const emoji = CATEGORY_EMOJI[t.category] || '📦';
      const date = t.date.slice(0, 10);
      const sign = t.type === 'income' ? '+' : '';
      console.log(`  ${date} ${emoji} ${t.description}: ${sign}$${t.amount.toFixed(2)}`);
    });
  }
  else {
    console.log('❌ Unknown option. Use --help for usage.');
  }
}

main();
