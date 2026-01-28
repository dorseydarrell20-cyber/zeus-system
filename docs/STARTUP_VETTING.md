# Startup Vetting Checklist - Deep Dive Validation

## What It Does

Validates high-scoring SaaS ideas against a comprehensive 11-category checklist:
1. Market Validation & Demand
2. Pain Point & Willingness to Pay
3. Research & Data Gathering
4. Technical & Business Feasibility
5. Audience & Distribution
6. Competitive Analysis
7. Minimum Viable Runway (MVR)
8. Business Model Validation
9. Product-Market Fit Indicators
10. Execution Readiness
11. Long-term Viability

## Usage

```bash
# Vet a specific idea
node scripts/startup-vetting.js --idea "AI Newsletter Responder"

# Use top idea from SaaS Idea Radar
node scripts/startup-vetting.js --file SAAS_IDEA_RADAR_NOTION.md

# Output
cat STARTUP_VETTING.md
```

## Scoring

| Score | Meaning |
|-------|---------|
| 🟢 Green Light (80%+) | Strong idea worth pursuing |
| 🟡 Yellow Light (60-79%) | Needs refinement before proceeding |
| 🔴 Red Light (<60%) | Consider pivoting |

## Output Includes

- Executive summary with recommendation
- Strengths and weaknesses breakdown
- Detailed checklist for all 11 categories
- Action items (immediate, before building, before launch)
- Go/No-Go decision

## Integration with SaaS Idea Radar

Run SaaS Idea Radar first:
```bash
node scripts/saas-idea-radar.js --timebox 45
```

Then vet the top idea (≥28/35):
```bash
node scripts/startup-vetting.js --idea "AI Newsletter Responder"
```

## Checklist Categories

### 1. Market Validation & Demand
- [ ] Market stable/growing (Google Trends)
- [ ] 10,000+ monthly searches
- [ ] Underserved niche
- [ ] Rides on growing trend
- [ ] Geographic opportunity

### 2. Pain Point & Willingness to Pay
- [ ] High pain + high willingness to pay
- [ ] Solves tedious, repetitive tasks
- [ ] Currently manual and time-consuming
- [ ] Copy-paste between tools
- [ ] People pay for workarounds

### 3. Research & Data Gathering
- [ ] Reddit "is there a tool" requests
- [ ] Facebook group complaints
- [ ] G2 review improvement opportunities
- [ ] Upwork/Fiverr service requests
- [ ] 8+ YouTube tutorials (can simplify)

### 4. Technical & Business Feasibility
- [ ] AI significantly improves solution
- [ ] One killer feature MVP
- [ ] Buildable in 48 hours
- [ ] APIs accessible
- [ ] 80-90% automatable

### 5. Audience & Distribution
- [ ] Target users congregate somewhere
- [ ] Content format identified
- [ ] Influencers mapped
- [ ] SEO opportunity
- [ ] Viral potential

### 6. Competitive Analysis
- [ ] Direct competitors analyzed
- [ ] Feature gaps identified
- [ ] Pricing opportunities
- [ ] UX gaps in existing solutions
- [ ] Geographic gaps

### 7. Minimum Viable Runway (MVR)
- [ ] Survival costs calculated
- [ ] $10K+ MRR target
- [ ] Pre-orders secured
- [ ] Manual service validation
- [ ] Bootstrap plan

### 8. Business Model Validation
- [ ] Recurring revenue model
- [ ] Multiple price tiers
- [ ] 80-90% gross margins
- [ ] Churn prevention
- [ ] Upsell opportunities

### 9. Product-Market Fit Indicators
- [ ] Solves your own problem (optional)
- [ ] Uses customer language
- [ ] Clear "wow moment"
- [ ] Referral potential
- [ ] Retention hooks

### 10. Execution Readiness
- [ ] Dedicated time allocated
- [ ] Skills gaps addressed
- [ ] Tool stack chosen
- [ ] Community strategy
- [ ] GTM approach outlined

### 11. Long-term Viability
- [ ] Ecosystem expansion potential
- [ ] Creates valuable data
- [ ] Network effects possible
- [ ] Acquisition potential
- [ ] Scalable without proportional costs

## Example Workflow

```bash
# 1. Run SaaS Idea Radar (2x/week)
node scripts/saas-idea-radar.js --timebox 45

# 2. If top idea scores ≥28, vet it
node scripts/startup-vetting.js --idea "AI Newsletter Responder"

# 3. If Green Light, proceed with building
# 4. If Yellow Light, address weaknesses
# 5. If Red Light, pivot or new idea
```

## Success Criteria

- **Green Light**: Proceed to build
- **Yellow Light**: Fill gaps, re-score
- **Red Light**: Find better idea
