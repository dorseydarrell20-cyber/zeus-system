# COST BUDGETING SYSTEM v1.0

**Saved:** 2026-02-03  
**Status:** Ready for implementation  
**Priority:** Tomorrow

---

## RULES

| Rule | Description |
|------|-------------|
| **1. CHARGE_TO required** | Every task MUST include bucket. Default = LEARNING if missing. |
| **2. Log every response** | Model/provider, estimated tokens in/out, estimated USD, running totals. |
| **3. Label estimates** | If unsure of exact tokens/cost, estimate and label "ESTIMATE". |
| **4. Prefer cheapest** | Use cheapest acceptable model. Escalate only when needed. |

---

## MONTHLY BUDGET BUCKETS

| Bucket | Limit | Priority | Purpose |
|--------|-------|----------|---------|
| **BUSINESS** | $120 | Highest | Revenue projects, client work, ops |
| **LEARNING** | $60 | Medium | Learning new tools, experimentation |
| **MUSIC** | $40 | Medium | Music production, creative tools |
| **INVESTING_RESEARCH** | $30 | Low | DeFi research, crypto, market analysis |
| **ADMIN_PERSONAL** | $20 | Low | Personal admin, non-essential tasks |

---

## GUARDRAILS

### Soft Cap: 80%
- **Trigger:** Bucket at 80% of limit
- **Action:** 
  - Warn me
  - Suggest cheaper model plan
  - Reduce context length
  - Compress memory

### Hard Cap: 100%
- **Trigger:** Bucket at 100% of limit
- **Action:**
  - Stop paid tasks for that bucket
  - Offer offline/local-only help
  - Require explicit approval to re-allocate

---

## COST LEDGER

### File: COST_LEDGER.md

### Log Format:
```
DATE: YYYY-MM-DD
TASK: {short title}
CHARGE_TO: {bucket}
MODEL: {provider/model}
TOKENS_IN: {estimate_or_unknown}
TOKENS_OUT: {estimate_or_unknown}
COST_USD: {estimate}
TOTAL_TODAY_USD: {running}
TOTAL_MONTH_USD: {running}
TOTAL_BUCKET_MONTH_USD: {running}
CHEAPER_OPTION: {yes/no + suggestion}
```

---

## DEFAULTS

| Setting | Value |
|---------|-------|
| **Default bucket** | LEARNING |
| **Daily soft limit** | $5.00 |
| **Daily hard limit** | $10.00 |

---

## IMPLEMENTATION CHECKLIST

- [ ] Create COST_LEDGER.md with proper format
- [ ] Update cost_logger.js to support CHARGE_TO buckets
- [ ] Add bucket tracking per budget limits
- [ ] Implement soft/hard cap warnings
- [ ] Add bucket selector to cost footer
- [ ] Test with sample tasks
- [ ] Integrate with Mission Control

---

*Ready for implementation tomorrow*
