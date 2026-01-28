# Financial Metrics Calculator - Shark Tank Style Validation

## Overview

Evaluates SaaS/business ideas against financial fundamentals:
1. Unit Economics (LTV, CAC, Gross Margin)
2. Growth Metrics (MRR, ARR, projections)
3. Cash Flow & Runway analysis
4. Shark Tank style answers to practice

## Usage

```bash
# Basic calculation
node scripts/financial-metrics.js --idea "SaaS product" --mrr 5000 --cac 200 --price 99 --cogs 10

# Full metrics
node scripts/financial-metrics.js \
  --idea "AI tool for creators" \
  --mrr 10000 \
  --cac 300 \
  --price 149 \
  --cogs 15 \
  --churn 3 \
  --expenses 5000 \
  --cash 50000
```

## Parameters

| Flag | Description | Default |
|------|-------------|---------|
| `--idea` | Business idea name | SaaS product |
| `--mrr` | Monthly Recurring Revenue | 0 |
| `--revenue` | Total revenue (non-SaaS) | 0 |
| `--cac` | Customer Acquisition Cost | 0 |
| `--price` | Selling price per unit | 99 |
| `--cogs` | Cost of Goods Sold per unit | 10 |
| `--churn` | Monthly churn rate % | 5 |
| `--expenses` | Monthly operating expenses | 2000 |
| `--cash` | Cash in bank | 10000 |

## Output: FINANCIAL_METRICS.md

Contains:
- Unit economics table (LTV, CAC, Gross Margin)
- Growth metrics (MRR, ARR, projections)
- Cash flow & runway analysis
- Shark Tank answers to practice
- Red flags identification
- Action items by timeline

## Key Metrics

### Unit Economics
| Metric | Formula | Healthy SaaS |
|--------|---------|-------------|
| Gross Margin | (Price - COGS) / Price | ≥70% |
| LTV | ARPU / Churn Rate | $1000+ |
| LTV:CAC | LTV / CAC | ≥3x |
| Payback | CAC / Gross Profit | ≤12 months |

### Growth
| Metric | Description |
|--------|-------------|
| MRR | Monthly Recurring Revenue |
| ARR | Annualized MRR × 12 |
| YoY Growth | Year-over-year % change |
| MoM Growth | Month-over-month % change |

### Runway
| Metric | Formula | Healthy |
|--------|---------|---------|
| Monthly Burn | Expenses - Revenue | Negative = profitable |
| Runway | Cash / Burn | 18+ months |

## Shark Tank Answers

Practice these:

1. **Revenue:** "Current MRR: $X, Annualized ARR: $Y, Gross Margin: Z%"
2. **Profit:** "Profitable/Burning $X/month"
3. **Unit Economics:** "Sell for $X, Cost $Y, Gross Profit $Z (W% margin)"
4. **CAC/LTV:** "CAC: $X, LTV: $Y, LTV:CAC: Zx"
5. **Growth:** "Growing X% MoM, Projected ARR: $Y in 12 months"
6. **Runway:** "Cash: $X, Burn: $Y/month, Z months runway"

## Integration with Pipeline

```
SaaS Idea Radar → Financial Metrics → Defensibility → Validate → Build
```

Run after SaaS Idea Radar scores ≥70 to validate business model fundamentals.

## Benchmarks

| Metric | Healthy | Target |
|--------|---------|--------|
| Gross Margin | ≥70% | 80%+ |
| LTV:CAC | ≥3x | 5x+ |
| Monthly Churn | ≤5% | 2-3% |
| Runway | ≥12 months | 18+ months |

---

*Part of Personal Ops Agent ecosystem*
