# Intent Ledger - Architecture Notes

**Project:** Intent Ledger (Purchase Decision System)
**Owner:** Darrell (The Operator)
**Agent:** Zeus
**Version:** 0.1-MVP
**Build Date:** 2026-02-04

---

## Core Concept

Every purchase is a hypothesis. Track the hypothesis, the tradeoff, and the result.

---

## Data Model

### purchase_intent table
```
id: uuid PRIMARY KEY
created_at: datetime
updated_at: datetime
status: enum(DRAFT, DECIDED, PURCHASED, DECLINED)
item_name: text
price: number
currency: text DEFAULT 'USD'
category: enum(TECH, MUSIC, HEALTH, HOME, SOFTWARE, OTHER)

-- The Why Stack
stated_reason: text
underlying_desire: text
expected_behavior_change: text
already_own_comparison: text

-- Alternatives (2 required)
alternatives: json ([{name, estimated_cost, rail}])

-- Identity Alignment Scores (1-10)
scores: json ({
  revenue_leverage: int,
  systems_shipping: int,
  music_output: int,
  health_energy: int,
  peace_risk_reduction: int,  -- includes "reduces phone time" factor
  identity_alignment: int
})

confidence_level: int (1-10)

-- Zeus Recommendation
recommendation: enum(BUY, DELAY, RECONSIDER)
recommendation_rationale: text
pushback_questions: json ([string])
risk_flags: json ([string])

-- Decision
decision: enum(BUY, DELAY, DECLINE, UNDECIDED)
decision_notes: text
purchase_date: date (optional)

-- Delay handling
delay_until: datetime (for 48-hour cooling)
override_justification: text (if bought before delay)
```

### reality_check table
```
id: uuid PRIMARY KEY
purchase_intent_id: uuid FOREIGN KEY
checkpoint_day: int (14, 30, or 90)
due_date: date
completed: boolean DEFAULT false
completed_at: datetime (optional)

-- Reflection fields
did_behavior_change_happen: boolean (optional)
value_score_1_to_10: int (optional)
would_buy_again: boolean (optional)
what_i_learned: text (optional)
```

---

## Features (MVP)

### F1: Purchase Intake Form
- Quick entry (< 2 minutes)
- Required: item_name, price, category, Why Stack (3 layers), 2 alternatives
- Identity scores sliders (1-10)
- Generate Recommendation button

### F2: Identity Alignment Scoring
- 6 dimensions scored 1-10:
  - Revenue Leverage
  - Systems/Shipping
  - Music Output
  - Health/Energy
  - Peace/Risk Reduction (includes "reduces phone time")
  - Identity Alignment

### F3: Opportunity Cost View
- Display 2 alternatives side-by-side
- Each alternative tagged by rail
- Simple tradeoff visualization

### F4: Zeus Recommendation Output
- Options: BUY / DELAY / RECONSIDER
- Includes:
  - Short rationale
  - Pushback questions
  - Risk flags
  - Next action

### F5: Decision Ledger (History)
- Table/list of all entries
- Filters: category, rail, recommendation, status
- Sort: newest/oldest

### F6: Post-Purchase Reality Checks
- 14/30/90 day checkpoints
- Creates tasks in Mission Control (lightweight)
- Click to open Intent Ledger for reflection
- Reflection captures: behavior change, value score, would buy again, learnings

---

## Delay Logic

- When recommendation = DELAY
- Set `delay_until` = now + 48 hours
- Auto-reprompt after 48 hours
- Override option: "Buy Now (Justified)" button
- If override: force 1-2 sentence justification

---

## Alternative Suggestions

- Zeus suggests up to 3 cheaper alternatives
- Only when confident (high-signal)
- Based on: category, price range, similar use cases

---

## MVP Exclusions (Explicit)

- No external price tracking
- No affiliate links
- No bank/credit card integration
- No automatic web scraping
- No push notifications (in-app reminders only)

---

## Mission Control Integration

Reality checks (14/30/90 days) appear as small tasks in Mission Control:
- Title: "Intent Ledger: [item_name] - 14-day check"
- Description: Link to Intent Ledger entry
- Rail: Systems (or original rail)
- Clicking opens the reflection form in Intent Ledger

---

## User Stories (from spec)

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| US1 | Log purchase idea in < 2 min | Create entry, capture price/category/intent |
| US2 | See function vs novelty | Why Stack (3 layers) + expected behavior change |
| US3 | Compare opportunity cost | 2 alternatives + tradeoff view |
| US4 | Get disciplined recommendation | Buy/Delay/Reconsider + rationale + questions |
| US5 | Review outcomes later | 14/30/90-day reflection prompts |

---

## UI Screens

### Screen 1: Purchase Intake
- Form: Purchase Intent
- Why Stack fields
- Scores sliders (1-10)
- Alternatives entry (2 required)
- Generate Recommendation button

### Screen 2: Decision Ledger
- Table/list of entries
- Filters: category, rail, recommendation, status
- Sort: newest/oldest

### Screen 3: Entry Detail
- Tradeoff view
- Recommendation panel
- Decision buttons (Buy/Delay/Decline)
- Reality check schedule panel

### Screen 4: Reality Checks
- Upcoming checks list
- Complete reflection form

---

## Clarifying Questions - ANSWERS

**Q1: Delay behavior?**
→ 48-hour cooling-off with auto-reprompts. Override requires 1-2 sentence justification.

**Q2: Peace/Risk scoring?**
→ Include "reduces phone time / distraction" explicitly.

**Q3: Spending caps?**
→ No hard caps. Visibility/tracking only (totals by category, month comparison).

**Q4: Alternative suggestions?**
→ Yes, up to 3 cheaper alternatives. High-signal only.

**Q5: Reality check integration?**
→ Show as tasks in Mission Control. Click opens Intent Ledger for reflection.

---

## Mission Control Backlog Entry (for when app runs)

```
Title: Intent Ledger MVP (Purchase Decision System)
Priority: P2
Rail: Systems
Status: Backlog
Do Not Start Before: 2026-02-04

Definition of Done:
- Purchase intake form implemented
- Ledger/history view implemented
- Recommendation output implemented
- Reality checks (14/30/90) implemented
- Seed demo data
- PR ready with README + test plan
```

---

## Next Steps (After 2026-02-04)

1. Add Intent Ledger as a module/tab in Mission Control
2. Create purchase_intent and reality_check tables
3. Build intake form with Why Stack + scores
4. Build alternative suggestion logic
5. Build recommendation engine (Zeus output)
6. Build decision ledger with filters
7. Build reality check scheduler
8. Integrate with Mission Control task creation
9. Seed demo data (5-10 sample purchases)
10. Create PR with README + test plan

---

*Notes prepared: 2026-01-29*
*Ready for build on: 2026-02-04*
