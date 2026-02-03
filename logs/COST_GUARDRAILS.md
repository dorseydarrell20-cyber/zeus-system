# Zeus Cost Guardrails

**Last Updated:** 2026-02-03

---

## Budget Limits

| Limit | Amount |
|-------|--------|
| **Daily Budget (soft)** | $5.00 |
| **Hard Stop** | $10.00 |

---

## Rules

### Rule 1: Daily Budget Warning
If forecast cost > $5.00:
→ **Propose cheaper plan first**
→ Ask: "This may cost $X. Use cheaper model?"

### Rule 2: Hard Stop
If forecast cost > $10.00:
→ **Require explicit approval**
→ Do NOT proceed until you say "YES"

---

## How I Enforce This

### Before Any Task
1. Estimate cost based on model routing rules
2. If estimate > $1 → warn you
3. If estimate > $5 → suggest cheaper approach
4. If estimate > $10 → STOP and wait for approval

### During Task
- Track cumulative spend
- Alert when approaching limits
- Pause non-urgent tasks at hard stop

---

## Override Commands

| Command | Effect |
|---------|--------|
| `OVERRIDE` | Continue past hard stop |
| `USE BEST` | Use most capable model (ignore budget) |
| `USE CHEAP` | Force cheapest model |
| `YES` | Confirm expensive task |

---

## Cost Estimation Reference

| Model | Est. Cost per Task |
|-------|-------------------|
| MiniMax-lightning | $0.00 |
| MiniMax-M2.1 | $0.02 - $0.10 |
| Claude Sonnet | $0.50 - $1.50 |
| Claude Opus | $1.00 - $3.00 |
| Codex | $0.10 - $0.50 |

---

*Applied to all Zeus operations*
