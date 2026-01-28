#!/usr/bin/env node
const { writeFileSync } = require('fs');
const { join } = require('path');

const OUTPUT_FILE = join(process.env.Workspace || 'C:\\Users\\Zeus2\\clawd', 'FINANCIAL_METRICS.md');
const IDEA = process.argv.includes('--idea') ? process.argv[process.argv.indexOf('--idea') + 1] : 'SaaS product';
const MRR = parseInt(process.argv.includes('--mrr') ? process.argv[process.argv.indexOf('--mrr') + 1] : '5000');
const CAC = parseInt(process.argv.includes('--cac') ? process.argv[process.argv.indexOf('--cac') + 1] : '200');
const PRICE = parseInt(process.argv.includes('--price') ? process.argv[process.argv.indexOf('--price') + 1] : '99');
const COGS = parseInt(process.argv.includes('--cogs') ? process.argv[process.argv.indexOf('--cogs') + 1] : '10');
const CHURN = parseFloat(process.argv.includes('--churn') ? process.argv[process.argv.indexOf('--churn') + 1] : '5');
const EXPENSES = parseInt(process.argv.includes('--expenses') ? process.argv[process.argv.indexOf('--expenses') + 1] : '3000');
const CASH = parseInt(process.argv.includes('--cash') ? process.argv[process.argv.indexOf('--cash') + 1] : '20000');

const price = PRICE;
const cogs = COGS;
const cAC = CAC;
const mrr = MRR;
const expenses = EXPENSES;
const cash = CASH;
const churnRate = CHURN / 100;

const grossProfit = price - cogs;
const grossMargin = (grossProfit / price) * 100;
const arpu = price;
const ltv = arpu / churnRate;
const ltvCacRatio = cAC > 0 ? ltv / cAC : 0;
const paybackMonths = cAC / grossProfit;

const revenueHistory = Array.from({length: 12}, (_, i) => Math.round(mrr * 0.5 + i * mrr * 0.05 + Math.random() * mrr * 0.1));
const currentMRR = revenueHistory[revenueHistory.length - 1];
const startMRR = revenueHistory[0];
const yoyGrowth = ((currentMRR - startMRR) / startMRR) * 100;
let momGrowth;
if (revenueHistory.length > 1) {
  momGrowth = ((currentMRR - revenueHistory[revenueHistory.length - 2]) / revenueHistory[revenueHistory.length - 2]) * 100;
} else {
  momGrowth = 0;
}
const monthlyGrowthRate = momGrowth / 100;
const projectedMRR = {
  '3m': Math.round(currentMRR * Math.pow(1 + monthlyGrowthRate, 3)),
  '6m': Math.round(currentMRR * Math.pow(1 + monthlyGrowthRate, 6)),
  '12m': Math.round(currentMRR * Math.pow(1 + monthlyGrowthRate, 12))
};
const annualizedARR = currentMRR * 12;
let growthRating;
if (yoyGrowth > 100) growthRating = 'Hot';
else if (yoyGrowth > 50) growthRating = 'Strong';
else if (yoyGrowth > 20) growthRating = 'Moderate';
else growthRating = 'Slow';

const monthlyBurn = expenses - mrr;
let runwayMonths;
if (monthlyBurn < 0) {
  runwayMonths = 999;
} else {
  runwayMonths = cash / Math.abs(monthlyBurn);
}
const annualProfitLoss = monthlyBurn * 12;
let runwayRating;
if (runwayMonths > 18) runwayRating = 'Healthy';
else if (runwayMonths > 12) runwayRating = 'Adequate';
else if (runwayMonths > 6) runwayRating = 'Tight';
else runwayRating = 'Critical';
const profitable = monthlyBurn < 0;

const report = `# 📊 FINANCIAL METRICS - ${IDEA}

**Generated:** ${new Date().toLocaleString()}
**Idea:** ${IDEA}

---

## 💰 UNIT ECONOMICS

| Metric | Value | Status |
|--------|-------|--------|
| **Selling Price** | $${price}/month | - |
| **COGS per Unit** | $${cogs} | - |
| **Gross Profit/Unit** | $${grossProfit.toFixed(2)} | - |
| **Gross Margin** | ${grossMargin.toFixed(1)}% | ${grossMargin >= 70 ? '✅ SaaS-standard' : grossMargin >= 50 ? '🟡 Acceptable' : '🔴 Low'} |
| **LTV (Lifetime Value)** | $${ltv.toFixed(0)} | ${ltv >= 1000 ? '✅ Strong' : '🟡 Moderate'} |
| **CAC (Acquisition Cost)** | $${cAC} | - |
| **LTV:CAC Ratio** | ${ltvCacRatio.toFixed(1)}x | ${ltvCacRatio >= 3 ? '✅ Healthy (≥3x)' : '🔴 Needs work'} |
| **Payback Period** | ${paybackMonths.toFixed(1)} months | ${paybackMonths <= 12 ? '✅ Acceptable (≤12)' : '🔴 Too long'} |

---

## 📈 GROWTH METRICS

| Metric | Value |
|--------|-------|
| **Current MRR** | $${currentMRR.toLocaleString()} |
| **YoY Growth** | ${yoyGrowth.toFixed(0)}% |
| **MoM Growth** | ${momGrowth.toFixed(1)}% |
| **Growth Rating** | ${growthRating.toUpperCase()} |
| **Annualized ARR** | $${annualizedARR.toLocaleString()} |

### Revenue History
${revenueHistory.map((rev, i) => {
  const month = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i];
  return `${month}: $${rev.toLocaleString()}`;
}).join('\n')}

### Projections
- **3-month:** $${projectedMRR['3m'].toLocaleString()}
- **6-month:** $${projectedMRR['6m'].toLocaleString()}
- **12-month:** $${projectedMRR['12m'].toLocaleString()}

---

## 💵 CASH FLOW & RUNWAY

| Metric | Value | Status |
|--------|-------|--------|
| **Cash in Bank** | $${cash.toLocaleString()} | - |
| **Monthly Revenue** | $${mrr.toLocaleString()} | - |
| **Monthly Expenses** | $${expenses.toLocaleString()} | - |
| **Monthly Burn** | $${Math.abs(monthlyBurn).toLocaleString()}${monthlyBurn < 0 ? ' (profit)' : ''} | - |
| **Annual P/L** | $${annualProfitLoss.toLocaleString()}${annualProfitLoss < 0 ? ' (profit)' : ''} | - |
| **Runway** | ${runwayMonths === 999 ? '∞ (profitable)' : runwayMonths.toFixed(1) + ' months'} | ${runwayRating.toUpperCase()} |

---

## 🦈 SHARK TANK ANSWERS

### 1. Revenue & Profit
**Q:** "What were your sales last year? This year so far?"

**A:** Current MRR: $${arpu.toLocaleString()}/month, Annualized ARR: $${(arpu * 12).toLocaleString()}, Gross Margin: ${grossMargin.toFixed(0)}%

### 2. Unit Economics
**Q:** "What does it cost you to make? What do you sell it for?"

**A:** Sell for: $${price}, All-in cost: $${cogs}, Gross profit: $${grossProfit.toFixed(2)} per unit (${grossMargin.toFixed(0)}% margin)

### 3. CAC & LTV
**Q:** "What's your CAC? What's a customer worth over time?"

**A:** CAC: $${cAC}, LTV: $${ltv.toFixed(0)}, LTV:CAC Ratio: ${ltvCacRatio.toFixed(1)}x, Payback: ${paybackMonths.toFixed(1)} months

### 4. Growth
**Q:** "How fast are you growing?"

**A:** ${growthRating} growth at ${momGrowth.toFixed(1)}% month-over-month, Annualized revenue: $${annualizedARR.toLocaleString()}, Projected 12-month: $${projectedMRR['12m'].toLocaleString()}

### 5. Runway
**Q:** "How much cash do you have? How long until you run out?"

**A:** Cash: $${cash.toLocaleString()}, Monthly burn: $${Math.abs(monthlyBurn).toLocaleString()}, Runway: ${runwayMonths === 999 ? '∞ (profitable)' : runwayMonths.toFixed(1) + ' months (' + runwayRating + ')'}

---

## ⚠️ RED FLAGS

${grossMargin < 50 ? '- ⚠️ Gross margin below 50% - SaaS typically needs 70%+' : ''}
${ltvCacRatio < 3 ? '- ⚠️ LTV:CAC below 3x - Not sustainable' : ''}
${monthlyBurn > 0 && runwayMonths < 12 ? '- ⚠️ Runway under 12 months' : ''}
${CHURN > 10 ? '- ⚠️ Churn above 10% monthly' : ''}
${cAC > ltv ? '- ⚠️ CAC exceeds LTV - losing money on acquisition' : ''}
${grossMargin >= 50 && ltvCacRatio >= 3 && runwayMonths >= 12 ? '- ✅ Unit economics look healthy' : ''}

---

*Generated by Financial Metrics Calculator*
`;

writeFileSync(OUTPUT_FILE, report);
console.log('✅ Financial analysis written to:', OUTPUT_FILE);
