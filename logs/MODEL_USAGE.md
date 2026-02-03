# Model Usage & Routing Rules

**Last Updated:** 2026-02-03  
**Purpose:** Define when to use which model for cost optimization

---

## Model Pricing Reference

| Model | Provider | Cost (Input) | Cost (Output) | Best For |
|-------|----------|--------------|---------------|----------|
| MiniMax-M2.1 | MiniMax | $0.015/1K | $0.060/1K | General tasks, summaries |
| MiniMax-M2.1-lightning | MiniMax | $0.00 (free) | $0.00 (free) | Fast lightweight tasks |
| Claude (Opus/Sonnet) | Anthropic | ~$15/1M | ~$75/1M | Complex reasoning, writing |
| Claude Haiku | Anthropic | ~$0.25/1M | ~$1.25/1M | Quick summaries |
| Codex | OpenAI | ~$0.01/1K | ~$0.03/1K | Code generation, PRs |

---

## Model Routing Rules

### Tier 1: Free / Ultra-Cheap (Use First)

**MiniMax-M2.1-lightning** (Free)
- Inbox triage
- Quick summaries
- Simple file listings
- Status checks
- Memory lookups

### Tier 2: Cheap (Standard Tasks)

**MiniMax-M2.1** (~$0.02-0.10 per task)
- Reading and summarizing documents
- Light research and web search
- Email drafting (non-critical)
- Meeting notes
- Simple translations
- Basic file edits

### Tier 3: Expensive (Use Judiciously)

**Claude Sonnet/Opus** (~$0.50-2.00 per task)
- Complex debugging
- Architecture decisions
- Important writing (documentation, proposals)
- Security reviews
- Code review (non-urgent)

**Codex** (~$0.10-0.50 per task)
- Code generation
- PR creation
- Test writing
- Refactoring
- New project scaffolding

---

## Task-Type Routing Matrix

| Task Type | Default Model | If Complex | If Urgent |
|-----------|---------------|------------|-----------|
| Read file | MiniMax-lightning | MiniMax-M2.1 | MiniMax-M2.1 |
| Write file | MiniMax-M2.1 | Claude | MiniMax-M2.1 |
| Web search | MiniMax-lightning | MiniMax-M2.1 | MiniMax-M2.1 |
| Summarize | MiniMax-lightning | MiniMax-M2.1 | MiniMax-lightning |
| Research | MiniMax-M2.1 | Claude | MiniMax-M2.1 |
| Code generation | Codex | Claude | Codex |
| Debugging | Claude | Claude | Claude |
| Writing docs | MiniMax-M2.1 | Claude | MiniMax-M2.1 |
| Planning | MiniMax-M2.1 | Claude | MiniMax-M2.1 |
| Memory search | MiniMax-lightning | MiniMax-M2.1 | MiniMax-lightning |

---

## Budget Guardrails

### Soft Cap: $5.00/day
- Trigger: Cumulative daily cost > $5.00
- Action: Add ⚠️ warning to responses
- Message: "Daily spend approaching $5. Soft cap warning."

### Hard Cap: $10.00/day
- Trigger: Cumulative daily cost > $10.00
- Action: Pause non-urgent tasks
- Message: "Hard cap ($10) reached. Pausing non-urgent tasks. Say 'OVERRIDE' to continue."

### Per-Task Cap: $1.00
- Trigger: Any single task estimated > $1.00
- Action: Warn before proceeding
- Message: "This task may cost >$1. Proceed? Say 'YES' or I'll use cheaper model."

---

## Cost-Per-Outcome Targets

| Outcome | Target Cost | Notes |
|---------|-------------|-------|
| PR created | < $0.50 | Code generation should be cheap |
| Research report | < $1.00 | Summaries are cheap |
| Daily Brief | < $0.25 | Mostly reading files |
| Prototype built | < $2.00 | One main coding session |
| Bug fixed | < $1.00 | Quick debugging |
| Weekly Review | < $0.50 | Summaries + aggregation |

---

## Override Commands

| Command | Effect |
|---------|--------|
| `OVERRIDE` | Continue past hard cap |
| `USE CHEAP` | Force MiniMax-lightning |
| `USE BEST` | Use most capable model (ignore budget) |
| `COST NOW` | Report current daily/monthly spend |

---

## Model Selection Flowchart

```
START TASK
    ↓
Is this quick/simple? (read, list, status)
    ├─ YES → MiniMax-M2.1-lightning (free)
    ↓ NO
Is this writing/summarizing/basic research?
    ├─ YES → MiniMax-M2.1 (cheap)
    ↓ NO
Is this coding/debugging/architecture?
    ├─ YES → Use Claude for planning, Codex for code
    ↓ NO
Is this important writing/security?
    ├─ YES → Claude
    ↓ NO
Default → MiniMax-M2.1
```

---

## Emergency Procedures

### If Budget Caps Are Hit
1. Stop non-essential tasks
2. Alert user with current spend
3. Wait for `OVERRIDE` or budget increase

### If Model Fails
1. Fall back to cheaper model
2. Log the failure and reason
3. Continue with cheaper option

### If Costs Seem Wrong
1. Check provider dashboard for actual usage
2. Compare with COST_LOG.csv
3. Flag discrepancy for review

---

*Maintained by Zeus Cost Telemetry System*
