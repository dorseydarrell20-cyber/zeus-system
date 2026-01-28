# SaaS Validation Engine - Pre-Build Testing Suite

## Overview

Comprehensive validation methods for high-scoring SaaS ideas (≥70% from SaaS Idea Radar).

## Usage

```bash
# Run all validation methods
node scripts/saas-validation.js --idea "creators AI Assistant" --all

# Run specific method
node scripts/saas-validation.js --idea "creators AI Assistant" --method mafia
node scripts/saas-validation.js --idea "creators AI Assistant" --method quiz
node scripts/saas-validation.js --idea "creators AI Assistant" --method interview
node scripts/saas-validation.js --idea "creators AI Assistant" --method runway

# With custom pricing
node scripts/saas-validation.js --idea "creators AI Assistant" --method mafia --price 149 --target 15000
```

## Validation Methods

| Method | Purpose | Time Required |
|--------|---------|---------------|
| Mafia Offer | Revenue commitment before building | 1 week |
| Quiz Landing | Qualify leads, build waitlist | 1 week |
| Demo-First | Test interest with video | 2-3 days |
| Service-First | Manual validation, get paid | 2-4 weeks |
| Fake Door | Paid ad testing | 1 week |
| Social Proof | Build audience, pre-orders | Ongoing |
| Community | Test in Facebook groups | 1 week |
| Competitive | Analyze 2-star reviews | 2-3 days |
| JTD Interviews | Deep customer insights | 1-2 weeks |
| Trend Validation | Data-backed demand proof | 1 day |
| Runway Calculator | Revenue commitment tracker | Ongoing |

## 4-Week Validation Checklist

### Week 1: Research + Landing Page
- [ ] Create compelling landing page
- [ ] Set up email capture (ConvertKit/Mailchimp)
- [ ] Post in 5 relevant communities
- [ ] Start competitive analysis (G2 reviews)
- **Success:** Landing page live, 5 posts, 10+ sign-ups

### Week 2: Direct Outreach
- [ ] Interview 10 potential customers
- [ ] Create demo video
- [ ] Send to 50 prospects
- [ ] Post on X/LinkedIn (build in public)
- **Success:** 10 interviews done, demo created, 5+ responses

### Week 3: Paid Validation
- [ ] Run small Google Ads campaign ($200-500)
- [ ] Track conversion rates
- [ ] Survey sign-ups about willingness to pay
- [ ] Analyze competitor reviews
- **Success:** Ads running, conversion data, analysis complete

### Week 4: Commitment Test
- [ ] Create "founding member" offer
- [ ] Ask for pre-orders/commitments
- [ ] Set minimum threshold to proceed
- [ ] Calculate runway
- **Success:** Offer live, pre-orders received, go/no-go decision

## Green Light Indicators

- 20%+ email sign-up rate from landing page traffic
- 10+ people willing to pay before you build
- Multiple unsolicited: "When will this be ready?"
- Positive engagement in communities (comments, shares, DMs)

## Red Light Indicators

- <5% conversion rate on landing page
- People say "interesting" but won't commit money
- No organic sharing or word-of-mouth
- You have to convince people they have the problem

## Integration with Pipeline

```
SaaS Idea Radar (≥70%) → Startup Vetting (Green Light) → Validation Engine → BUILD
```

## Output Files

| File | Purpose |
|------|---------|
| SAAS_VALIDATION.md | Full validation report |
| Scripts | Method-specific generators |

## Quick Reference

**Mafia Offer:**
```
node scripts/saas-validation.js --idea "Idea" --method mafia --price 99 --target 10000
```

**Quiz Landing Page:**
```
node scripts/saas-validation.js --idea "Idea" --method quiz
```

**Customer Interviews:**
```
node scripts/saas-validation.js --idea "Idea" --method interview --price 99
```

**Runway Calculator:**
```
node scripts/saas-validation.js --idea "Idea" --method runway --price 99 --target 15000
```
