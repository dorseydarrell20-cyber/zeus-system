# Defensibility Scorer - AI Application Moat Analysis

## Overview

Evaluates AI applications against the 5 defensibility parameters from Yishan Wong's thesis:
1. Unique Data Moats
2. Physical World Integration
3. Workflow & Process Embedding
4. Specialized Model Architecture
5. Network Effects & Community

## Usage

```bash
# Analyze a single idea
node scripts/defensibility.js --idea "AI content generator for enterprises"

# Output file
cat DEFENSIBILITY_ANALYSIS.md
```

## What It Analyzes

### Defensibility Parameters

| Parameter | Weight | Criteria |
|-----------|--------|----------|
| Unique Data Moats | 4x | Proprietary data, domain knowledge, real-time streams |
| Physical Integration | 3x | Hardware, real-world feedback, geographic data |
| Workflow Embedding | 3x | Enterprise integration, compliance, orchestration |
| Specialized Architecture | 3x | Fine-tuning, multi-modal, real-time processing |
| Network Effects | 2x | User content, professional networks, marketplaces |

### Vulnerability Assessment

| Vulnerability | Severity | Description |
|--------------|-----------|-------------|
| Simple Wrapper | Critical | Replicable with single API call |
| Commoditization | High | Foundation models expanding capabilities |
| Timing | Medium | Window of opportunity closing |
| Integration Debt | Medium | Shallow integration, easy replacement |

## Scoring

- **0-60**: Weak defensibility - high vulnerability to commoditization
- **60-100**: Moderate defensibility - some protection, but gaps exist
- **100+**: Strong defensibility - genuine moats established

## Integration with SaaS Idea Radar

Use after SaaS Idea Radar scores ≥70:

```bash
# Find ideas
node scripts/saas-idea-radar.js --all

# Score defensibility of top ideas
node scripts/defensibility.js --idea "Top ranked idea"

# If defensibility score < 70, consider pivoting
node scripts/pivot-strategist.js --idea "Idea" --revenue 0
```

## Strategic Recommendations

### Focus Areas
- Industrial AI (manufacturing, energy, logistics)
- Healthcare AI (diagnostic tools with proprietary data)
- Robotics & Automation (physical world applications)
- Specialized Professional Tools (legal, financial, scientific)
- World Models & Simulation (digital-physical bridges)

### Avoid
- Simple chat interfaces
- Single API call applications
- Pure content generation tools
- Apps without proprietary data

## Output

DEFENSIBILITY_ANALYSIS.md contains:
- Overall score and rating
- Parameter breakdown with assessments
- Vulnerability identification
- Actionable recommendations
- Strategic focus areas

## Core Insight

> "The white space isn't in building another AI wrapper—it's in finding the intersection of AI capabilities with unique, defensible assets that create genuine competitive moats."

---

*Part of Personal Ops Agent ecosystem*
