# SaaS Idea Radar - Gold Mining Framework Edition

## Overview

Enhanced SaaS Idea Radar combining multiple validated discovery methods:

1. **Gold Mining Framework** - Reddit mining + AI processing
2. **Tedious Workflow Approach** - Systematic automation targets
3. **Personal Audit Method** - Your repeated patterns
4. **Market Research Shortcuts** - G2, Upwork, YouTube patterns

## Usage

```bash
# Gold Mining Framework (default)
node scripts/saas-idea-radar.js --method goldmine --niche "creators"

# Tedious Workflow Approach
node scripts/saas-idea-radar.js --method tedious --job "social media manager"

# Personal Audit Method
node scripts/saas-idea-radar.js --method audit

# Run all methods
node scripts/saas-idea-radar.js --all

# Custom timebox
node scripts/saas-idea-radar.js --timebox 90
```

## Methods

### 1. Gold Mining Framework

**Step 1: Find Underserved Market**
- Core markets: Health, Wealth, Relationships
- Validate with Google Trends
- Pick niche with edge/interest

**Step 2: Mine Reddit**
```bash
site:reddit.com ("I hate" OR "frustrated" OR "struggling" OR "wish there was" OR "is there a tool") + [niche]
```
- Look for 40+ comment threads
- Focus on specific subreddits

**Step 3: Process with AI**
- Pain Point Extractor
- Market Gap Generator
- Landing Page Creator

### 2. Tedious Workflow Approach

Prompt: "Give me 10 tedious workflows that a [job title] does that AI could automate"

**Focus Areas:**
- Content: video repurposing, caption writing, scheduling
- Data: data entry, report generation, invoice processing
- Communication: email responses, follow-ups, meeting notes
- Creative: asset resizing, format conversion, metadata tagging

### 3. Personal Audit Method

Check for:
- Repeated LLM prompts (same thing asked multiple times)
- Copy-paste between 8+ tools
- Manual repetitive workflows
- "I do this every day/week" patterns

### 4. Market Research Shortcuts

- G2 reviews: 2-star tools with high usage
- Upwork/Fiverr: "AI + manual work" gig patterns
- YouTube: 8+ tutorials for same task (can simplify)

## Validation Trifecta

Every idea must pass:

| Check | Description |
|-------|-------------|
| ✅ High Demand + Few Tools | Market needs solution, no good options |
| ✅ High Pain + High Willingness to Pay | People hurt and will pay |
| ✅ Trending Market | Google Trends shows growth/stability |

## Scoring System (Enhanced)

| Dimension | Score | Description |
|-----------|-------|-------------|
| Pain Intensity | 1-5 | How painful is the problem? |
| Frequency | 1-5 | How often does it occur? |
| Willing to Pay | 1-5 | Evidence of payment? |
| Clarity | 1-5 | Clear buyer + workflow? |
| Build Simplicity | 1-5 | Can MVP ship in 1-2 weeks? |
| Distribution | 1-5 | Path to reach customers? |
| Competition | 1-5 | Niche-able opportunity? |
| Validation Trifecta | 1-5 | All 3 checks passed? |
| Tedious Workflow | 1-5 | Confirmed tedious pattern? |
| Market Size | 1-5 | Large enough market? |

**Total: 50/50 (100%)**
**Threshold to promote: ≥53%**

## 48-Hour Rule

Best ideas validate and prototype in 48 hours:

**Day 1 (6 hours):**
- 2 hrs: Deep Reddit mining
- 1 hr: Collect 5+ user quotes
- 1 hr: Validate pricing willingness
- 2 hrs: Competitive analysis

**Day 2 (6 hours):**
- 4 hrs: Build basic prototype
- 2 hrs: Landing page + launch

## Output Files

| File | Purpose |
|------|---------|
| SAAS_IDEA_RADAR.md | Full report with all ideas |
| SAAS_IDEA_RADAR_NOTION.md | Notion-ready import format |

## Integration with Startup Vetting

```bash
# 1. Find ideas
node scripts/saas-idea-radar.js --method goldmine --niche "creators"

# 2. If idea scores ≥70%, vet it
node scripts/startup-vetting.js --idea "Idea Name"

# 3. If Green Light, BUILD
```

## Example Workflow

```bash
# Monday morning - Find ideas
node scripts/saas-idea-radar.js --all --timebox 60

# If top idea scores high, vet it
node scripts/startup-vetting.js --idea "Content Repurposing Engine"

# If Green Light, start 48-hour build
# Day 1: Research + validate
# Day 2: Build + launch
```

## Success Metrics

- Ideas analyzed per run
- Ideas promoted (≥53%)
- Ideas vetted
- Ideas built
- Revenue generated

---

*Part of Personal Ops Agent ecosystem*
