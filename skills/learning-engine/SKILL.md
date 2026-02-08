# Zeus Learning Engine v1.0

## Purpose
Learn from mistakes and near-misses in a critical, goal-aligned way. Convert failures into reusable rules, playbooks, and code patches.

## Triggers
- Any cron job failure
- Any API error or webhook failure
- User says: "not what I meant", "this isn't working", "you didn't follow instructions"
- Cost exceeds budget threshold
- Security concern or prompt injection detected

## Process

### Step 1: Detect
Create a Learning Event record with timestamp, context, and error details.

### Step 2: Diagnose
Write a short postmortem:
- What happened
- Why it happened (root cause)
- Impact (time lost, user frustration, cost)

### Step 3: ExtractRule
Create ONE small rule that prevents recurrence.
- Should be actionable
- Should prevent a class of failures, not just this one instance
- Keep it minimal

### Step 4: Patch
- Implement as code patch if possible
- Otherwise: SOP/checklist/template update

### Step 5: Test
Run a smoke test proving the fix works.

### Step 6: Store
- Save to /skills/learning-engine/
- Update RULES_INDEX.md

## Critical Thinking Constraints
- Prefer fixes that prevent a class of failures, not one-off bugs
- Minimize complexity. Smallest fix that works wins
- Every learning must improve leverage, reliability, cost, or security

## Outputs
- LEARNING_EVENTS.md (append-only)
- RULES_INDEX.md
- One PR or patch per learning when applicable

## Integration
Call this skill automatically when:
- Any exec command fails with non-zero exit code
- Any API returns 500 error
- User expresses dissatisfaction
- Cron job payload indicates failure
