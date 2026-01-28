#!/usr/bin/env node
/**
 * PIVOT STRATEGIST - Business Model Redesign Engine
 * 
 * What it does:
 * 1. Diagnoses current business model like a VC/bank would
 * 2. Evaluates unit economics, distribution risk, operational complexity
 * 3. Proposes 3-5 pivot options across multiple dimensions
 * 4. Ranks options by upside vs risk
 * 5. Outputs funding story and collateral strength for each
 * 
 * Usage: node scripts/pivot-strategist.js --idea "Current Idea" --revenue 0 --constraints "limited capital"
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const OUTPUT_FILE = join(WORKSPACE, 'PIVOT_ANALYSIS.md');
const IDEA = process.argv.includes('--idea') 
  ? process.argv[process.argv.indexOf('--idea') + 1] 
  : 'creators AI assistant';
const REVENUE = parseInt(process.argv.includes('--revenue') 
  ? process.argv[process.argv.indexOf('--revenue') + 1] 
  : '0');
const AUDIENCE = process.argv.includes('--audience') 
  ? process.argv[process.argv.indexOf('--audience') + 1] 
  : 'solo creators, indie hackers';
const SKILLS = process.argv.includes('--skills') 
  ? process.argv[process.argv.indexOf('--skills') + 1] 
  : 'coding, automation, content';
const ASSETS = process.argv.includes('--assets') 
  ? process.argv[process.argv.indexOf('--assets') + 1] 
  : 'claude code, n8n, audience building';
const CONSTRAINTS = process.argv.includes('--constraints') 
  ? process.argv[process.argv.indexOf('--constraints') + 1] 
  : 'limited capital, solo founder';
const RISK_TOLERANCE = process.argv.includes('--risktolerance') 
  ? process.argv[process.argv.indexOf('--risktolerance') + 1] 
  : 'medium';

// ============== DIAGNOSIS FRAMEWORKS ==============

const VC_CRITERIA = {
  unitEconomics: {
    name: 'Unit Economics',
    weight: 4,
    factors: ['CAC', 'LTV', 'LTV:CAC', 'Gross Margin', 'Payback Period']
  },
  marketSize: {
    name: 'Market Size',
    weight: 3,
    factors: ['TAM', 'SAM', 'SOM', 'Growth Rate']
  },
  distribution: {
    name: 'Distribution Risk',
    weight: 3,
    factors: ['CAC Channels', 'Viral Coefficient', 'Sales Efficiency']
  },
  operational: {
    name: 'Operational Complexity',
    weight: 2,
    factors: ['Scalability', 'Support Burden', 'Infrastructure Needs']
  },
  defensibility: {
    name: 'Defensibility',
    weight: 3,
    factors: ['Network Effects', 'Data Moat', 'Brand', 'Switching Costs']
  },
  team: {
    name: 'Team Fit',
    weight: 2,
    factors: ['Domain Expertise', 'Execution Capability', 'Advisory']
  }
};

const BANK_CRITERIA = {
  cashFlow: {
    name: 'Cash Flow Clarity',
    weight: 4,
    factors: ['Recurring Revenue', 'Predictability', 'Creditworthiness']
  },
  collateral: {
    name: 'Collateral Strength',
    weight: 3,
    factors: ['Assets', 'Receivables', 'Contracts', 'MRR Backed']
  },
  leverage: {
    name: 'Leverage Ratio',
    weight: 2,
    factors: ['Debt:Equity', 'Debt:MRR', 'Coverage Ratio']
  },
  downside: {
    name: 'Downside Protection',
    weight: 3,
    factors: ['Churn Risk', 'Customer Concentration', 'Market Cyclicality']
  }
};

// ============== PIVOT DIMENSIONS ==============

const PIVOT_TYPES = {
  segment: {
    name: 'Target Segment Pivot',
    description: 'Change who you sell to',
    examples: [
      'B2B instead of B2C',
      'Enterprise instead of SMB',
      'Niche vertical instead of horizontal',
      'Geographic expansion/contraction'
    ]
  },
  pricing: {
    name: 'Pricing Model Pivot',
    description: 'Change how you monetize',
    examples: [
      'Freemium → Paid only',
      'Per-seat → Usage-based',
      'Subscription → Perpetual license',
      'Add consulting/services layer'
    ]
  },
  packaging: {
    name: 'Packaging Pivot',
    description: 'Bundle/unbundle features',
    examples: [
      'Expand scope → Platform play',
      'Contract scope → Point solution',
      'Add white-label option',
      'Create API/product dual offering'
    ]
  },
  businessModel: {
    name: 'Business Model Pivot',
    description: 'Change revenue mix',
    examples: [
      'SaaS → Agency + Product',
      'Product → Marketplace',
      'Direct → Channel/partner',
      'Add services to product'
    ]
  },
  gtm: {
    name: 'Go-to-Market Pivot',
    description: 'Change how you acquire customers',
    examples: [
      'Bottom-up → Top-down',
      'Self-serve → Sales-led',
      'Paid ads → Content/SEO',
      'Outbound → Inbound'
    ]
  },
  scope: {
    name: 'Scope Pivot',
    description: 'Change product boundaries',
    examples: [
      'Add adjacent features',
      'Remove complexity',
      'Create MVP version',
      'Build platform vs point tool'
    ]
  }
};

// ============== DIAGNOSIS GENERATOR ==============

function diagnoseCurrentModel(idea, revenue, audience, skills, assets, constraints, riskTolerance) {
  const diagnosis = {
    score: 0,
    maxScore: 100,
    issues: [],
    strengths: [],
    verdict: '',
    vcPerspective: '',
    bankPerspective: ''
  };
  
  // Simulated diagnosis (replace with real analysis)
  const revenueNum = parseInt(revenue) || 0;
  
  // Unit economics assessment
  if (revenueNum === 0) {
    diagnosis.issues.push('No revenue - unproven monetization');
    diagnosis.score -= 10;
  } else if (revenueNum < 1000) {
    diagnosis.issues.push('Early revenue - validate unit economics');
    diagnosis.score += 30;
  } else if (revenueNum < 10000) {
    diagnosis.issues.push('Some revenue - optimize LTV:CAC');
    diagnosis.score += 50;
  } else {
    diagnosis.issues.push('Solid revenue - prove scalability');
    diagnosis.score += 70;
  }
  
  // Audience assessment
  if (audience.includes('solo') || audience.includes('indie')) {
    diagnosis.issues.push('SMB/Solo audience - lower ACV, higher churn risk');
    diagnosis.score -= 5;
  } else if (audience.includes('enterprise')) {
    diagnosis.strengths.push('Enterprise audience - higher ACV, longer sales cycle');
    diagnosis.score += 15;
  }
  
  // Skills assessment
  if (skills.includes('coding')) {
    diagnosis.strengths.push('Technical founder - lower dev costs');
    diagnosis.score += 10;
  }
  if (skills.includes('content') || skills.includes('audience')) {
    diagnosis.strengths.push('Content/Audience skills - lower CAC potential');
    diagnosis.score += 10;
  }
  
  // Constraints assessment
  if (constraints.includes('limited capital')) {
    diagnosis.issues.push('Capital constrained - prioritize unit economics');
    diagnosis.score -= 10;
  }
  if (constraints.includes('solo')) {
    diagnosis.issues.push('Solo founder - operational bottleneck risk');
    diagnosis.score -= 5;
  }
  
  // Risk tolerance mapping
  const riskMap = {
    'low': { appetite: 'conservative', target: 'steady cash flow' },
    'medium': { appetite: 'balanced', target: 'growth with path to profitability' },
    'high': { appetite: 'aggressive', target: 'maximizing upside' }
  };
  const riskProfile = riskMap[riskTolerance] || riskMap.medium;
  
  // Final scoring
  diagnosis.score = Math.max(0, Math.min(100, diagnosis.score));
  
  // Verdict
  if (diagnosis.score >= 70) {
    diagnosis.verdict = '🟢 VIABLE - Proceed with current model';
  } else if (diagnosis.score >= 50) {
    diagnosis.verdict = '🟡 OPTIMIZE - Consider targeted pivots';
  } else {
    diagnosis.verdict = '🔴 REDESIGN - Significant pivots recommended';
  }
  
  // VC Perspective
  diagnosis.vcPerspective = `
**Would I fund this?** ${diagnosis.score >= 60 ? 'Maybe' : 'Unlikely'}

**Key concerns:**
${diagnosis.issues.slice(0, 3).map(i => `- ${i}`).join('\n')}

**Key strengths:**
${diagnosis.strengths.slice(0, 3).map(s => `- ${s}`).join('\n')}

**Funding recommendation:** ${diagnosis.score >= 70 ? 'Seed round viable with $XM target' : 'Validate unit economics first'}
`;
  
  // Bank Perspective
  diagnosis.bankPerspective = `
**Would I finance this?** ${diagnosis.score >= 65 ? 'Conditional yes' : 'No'}

**Collateral strength:** ${diagnosis.score >= 70 ? 'MRR-backed receivables' : 'Limited hard assets'}

**Cash flow clarity:** ${revenueNum > 0 ? 'Has recurring revenue' : 'Unproven'}

**Financing recommendation:** ${diagnosis.score >= 65 ? 'Revenue-based financing viable at 2-3x MRR' : 'Bootstrap or grant first'}
`;
  
  return diagnosis;
}

// ============== PIVOT OPTIONS GENERATOR ==============

function generatePivotOptions(idea, revenue, audience, skills, assets, constraints, riskTolerance) {
  const pivots = [
    {
      type: 'segment',
      name: 'B2B Pivot',
      description: 'Target businesses instead of individuals',
      rationale: 'B2B offers higher ACV ($5K-50K vs $50-500), lower churn, clearer ROI for customers',
      changes: {
        pricing: 'Increase from $99 to $5,000-50,000/year',
        product: 'Add enterprise features (SSO, audit logs, SLA)',
        gtm: 'Shift from content to sales-led'
      },
      economics: {
        cac: 'Higher ($5-10K vs $100-500)',
        ltv: 'Higher ($50-200K vs $500-2K)',
        margin: 'Similar (80%+), but support costs up',
        payback: 'Longer (12-18 months vs 3-6 months)'
      },
      risk: 'medium',
      upside: 'high',
      timeline: '3-6 months to pivot',
      fundingStory: 'Enterprise SaaS playbook - $2M seed to prove 5-10 enterprise customers at $20K ACV',
      collateral: 'Stronger - enterprise contracts, longer commitments'
    },
    {
      type: 'pricing',
      name: 'Usage-Based Pricing',
      description: 'Shift from subscription to consumption model',
      rationale: 'Aligns cost with value, reduces churn perception, captures more willingness to pay',
      changes: {
        pricing: 'Per API call / per task / per compute unit',
        product: 'Add usage dashboards and forecasting',
        gtm: 'Target cost-conscious buyers who want predictability'
      },
      economics: {
        cac: 'Similar',
        ltv: 'Higher for power users, lower for light users',
        margin: 'Strong (marginal cost is low)',
        payback: 'Faster for transactional use cases'
      },
      risk: 'low',
      upside: 'medium',
      timeline: '1-2 months to implement',
      fundingStory: 'Infrastructure-like economics - predictable at scale, margins improve with volume',
      collateral: 'Weaker - usage is variable, less contractually committed'
    },
    {
      type: 'businessModel',
      name: 'Agency + Product Hybrid',
      description: 'Sell services alongside product',
      rationale: 'Services provide immediate revenue, product provides leverage and scale',
      changes: {
        pricing: '$10K/month retainer + product included',
        product: 'Customization for enterprise clients',
        gtm: 'Consultative sales for services, land-and-expand for product'
      },
      economics: {
        cac: 'Lower - services attract customers',
        ltv: 'Higher - multi-year engagements',
        margin: 'Lower (services 30-50%, product 80%+)',
        payback: 'Faster - services bill monthly'
      },
      risk: 'medium',
      upside: 'medium',
      timeline: 'Immediate - can start selling services today',
      fundingStory: 'Cash flow positive potential - services fund product development',
      collateral: 'Strong - service contracts, MRR from services'
    },
    {
      type: 'packaging',
      name: 'Point Solution Pivot',
      description: 'Narrow focus to one specific problem',
      rationale: 'Easier to build, clearer value proposition, faster time to market',
      changes: {
        pricing: '$29-99/month (micro-SaaS)',
        product: 'Single feature, deeply polished',
        gtm: 'Content marketing, SEO for specific keywords'
      },
      economics: {
        cac: 'Lower ($50-200)',
        ltv: 'Lower ($300-1K)',
        margin: 'Higher (simpler product, less support)',
        payback: 'Faster (2-3 months)'
      },
      risk: 'low',
      upside: 'low',
      timeline: '1-2 months to MVP',
      fundingStory: 'Bootstrappable - prove concept with under $50K investment',
      collateral: 'Weaker - small contracts, limited history'
    },
    {
      type: 'gtm',
      name: 'Product-Led Growth Pivot',
      description: 'Shift to bottom-up, self-serve motion',
      rationale: 'Lower sales costs, faster distribution, viral potential',
      changes: {
        pricing: 'Freemium tier → $29-99/month',
        product: 'Onboarding flow, viral loops, self-service analytics',
        gtm: 'Content, SEO, community, product-led expansion'
      },
      economics: {
        cac: 'Lower for successful PLG ($100-300)',
        ltv: 'Higher if viral coefficient > 1',
        margin: 'High (80%+), but R&D up',
        payback: 'Variable (3-12 months)'
      },
      risk: 'high',
      upside: 'very high',
      timeline: '3-6 months to implement',
      fundingStory: 'PLG playbook - raise $3-5M to fuel growth, similar to Notion, Slack, Dropbox',
      collateral: 'Weaker - relies on growth metrics, not contracts'
    }
  ];
  
  // Filter based on risk tolerance
  const riskMap = { 'low': ['low'], 'medium': ['low', 'medium'], 'high': ['low', 'medium', 'high'] };
  const allowedRisks = riskMap[riskTolerance] || ['low', 'medium'];
  
  const filteredPivots = pivots.filter(p => allowedRisks.includes(p.risk));
  
  // Sort by risk-adjusted upside
  const scoredPivots = filteredPivots.map(p => {
    const riskScore = { 'low': 3, 'medium': 2, 'high': 1 }[p.risk];
    const upsideScore = { 'low': 2, 'medium': 3, 'high': 4, 'very high': 5 }[p.upside];
    const score = riskScore * 3 + upsideScore * 2;
    return { ...p, score };
  }).sort((a, b) => b.score - a.score);
  
  return scoredPivots;
}

// ============== MAIN REPORT GENERATOR ==============

function generatePivotReport(idea, revenue, audience, skills, assets, constraints, riskTolerance) {
  const diagnosis = diagnoseCurrentModel(idea, revenue, audience, skills, assets, constraints, riskTolerance);
  const pivots = generatePivotOptions(idea, revenue, audience, skills, assets, constraints, riskTolerance);
  
  const report = `# 🔄 PIVOT STRATEGIST - Business Model Redesign

**Generated:** ${new Date().toLocaleString()}
**Current Idea:** ${idea}
**Revenue:** $${revenue}/month
**Target Audience:** ${audience}
**Skills:** ${skills}
**Assets:** ${assets}
**Constraints:** ${constraints}
**Risk Tolerance:** ${riskTolerance}

---

## 📊 DIAGNOSIS (VC / Bank Perspective)

### Overall Score: ${diagnosis.score}/100
**Verdict:** ${diagnosis.verdict}

### Current Model Assessment

**Issues Identified:**
${diagnosis.issues.length > 0 ? diagnosis.issues.map(i => `- ${i}`).join('\n') : '- No major issues identified'}

**Strengths:**
${diagnosis.strengths.length > 0 ? diagnosis.strengths.map(s => `- ${s}`).join('\n') : '- No explicit strengths identified'}

### VC Perspective
${diagnosis.vcPerspective}

### Bank Perspective
${diagnosis.bankPerspective}

---

## 🎯 PIVOT OPTIONS (Ranked by Risk-Adjusted Upside)

${pivots.map((pivot, i) => `
### ${i + 1}. ${pivot.name}

**Type:** ${PIVOT_TYPES[pivot.type]?.name || pivot.type}
**Description:** ${pivot.description}
**Rationale:** ${pivot.rationale}

**Risk Level:** ${pivot.risk.toUpperCase()} | **Upside Potential:** ${pivot.upside.toUpperCase()} | **Timeline:** ${pivot.timeline}

#### Changes Required

| Dimension | Current → Target |
|-----------|------------------|
| **Pricing** | ${pivot.changes.pricing || 'No change'} |
| **Product** | ${pivot.changes.product || 'No change'} |
| **Go-to-Market** | ${pivot.changes.gtm || 'No change'} |

#### Unit Economics

| Metric | Impact |
|--------|--------|
| CAC | ${pivot.economics.cac} |
| LTV | ${pivot.economics.ltv} |
| Gross Margin | ${pivot.economics.margin} |
| Payback Period | ${pivot.economics.payback} |

#### Funding Story
${pivot.fundingStory}

#### Collateral Strength
${pivot.collateral}

---
`).join('\n')}

---

## ⚖️ TRADE-OFF MATRIX

| Pivot | Risk | Upside | Timeline | Funding | Collateral |
|-------|------|--------|----------|---------|------------|
${pivots.map(p => `| ${p.name} | ${p.risk.toUpperCase()} | ${p.upside} | ${p.timeline} | ${p.fundingStory.split(' - ')[0]} | ${p.collateral.split(' - ')[0]} |`).join('\n')}

---

## 🎯 RECOMMENDED PATH

### If You Want to Minimize Risk (Default Alive)
**Recommended:** ${pivots.find(p => p.risk === 'low')?.name || 'Point Solution Pivot'}

**Why:** Lower capital requirements, faster to market, clearer path to profitability.

### If You Want Balanced Risk/Reward
**Recommended:** ${pivots.find(p => p.risk === 'medium')?.name || 'Agency + Product Hybrid'}

**Why:** Services provide cash flow, product provides leverage.

### If You Want Maximum Upside
**Recommended:** ${pivots.find(p => p.upside === 'very high')?.name || pivots[0]?.name}

**Why:** Highest growth potential, fundable narrative, large market opportunity.

---

## 📚 NEXT STEPS

### Before Pivoting
1. [ ] Validate new target segment (5-10 customer interviews)
2. [ ] Test pricing hypothesis (landing page, waitlist)
3. [ ] Assess operational requirements

### During Pivot (0-3 months)
1. [ ] Update positioning and messaging
2. [ ] Adjust product roadmap
3. [ ] Rebuild GTM motion

### After Pivot (3-6 months)
1. [ ] Measure new unit economics
2. [ ] Refine based on feedback
3. [ ] Scale what works

---

## 🎒 APPENDIX: FRAMEWORK REFERENCE

### VC Evaluation Criteria

| Dimension | Weight | Key Questions |
|-----------|--------|---------------|
| Unit Economics | 4x | CAC, LTV, Gross Margin, Payback |
| Market Size | 3x | TAM, SAM, SOM, Growth Rate |
| Distribution Risk | 3x | CAC Channels, Viral Coefficient |
| Defensibility | 3x | Network Effects, Data Moat, Brand |
| Operational Complexity | 2x | Scalability, Support Burden |
| Team Fit | 2x | Domain Expertise, Execution |

### Bank Evaluation Criteria

| Dimension | Weight | Key Questions |
|-----------|--------|---------------|
| Cash Flow Clarity | 4x | Recurring Revenue, Predictability |
| Collateral Strength | 3x | Assets, Receivables, Contracts |
| Leverage Ratio | 2x | Debt:MRR, Coverage Ratio |
| Downside Protection | 3x | Churn, Concentration, Cyclicality |

---

*Generated by Pivot Strategist*
*Run: \`node scripts/pivot-strategist.js --idea "Your Idea" --revenue 0 --risktolerance medium\`*
`;

  return report;
}

function main() {
  console.log('\n🔄 PIVOT STRATEGIST - Business Model Redesign\n');
  console.log(`💡 Current Idea: ${IDEA}`);
  console.log(`💰 Revenue: $${REVENUE}/month`);
  console.log(`👥 Audience: ${AUDIENCE}`);
  console.log(`🎯 Risk Tolerance: ${RISK_TOLERANCE}\n`);
  
  console.log('🔍 Analyzing current model and generating pivots...\n');
  
  const report = generatePivotReport(IDEA, REVENUE, AUDIENCE, SKILLS, ASSETS, CONSTRAINTS, RISK_TOLERANCE);
  writeFileSync(OUTPUT_FILE, report);
  
  console.log('✅ PIVOT ANALYSIS GENERATED\n');
  console.log(`📖 Read full report: cat ${OUTPUT_FILE}\n`);
  
  console.log('📊 KEY OUTPUTS:');
  console.log('   - VC diagnosis of current model');
  console.log('   - Bank financing assessment');
  console.log('   - 3-5 ranked pivot options');
  console.log('   - Unit economics comparison');
  console.log('   - Funding story for each');
  console.log('   - Trade-off matrix\n');
  
  console.log('---');
  console.log('PIVOT STRATEGIST COMPLETE');
  console.log(`- Idea: ${IDEA}`);
  console.log(`- Diagnosis Score: See report`);
  console.log(`- Pivot Options: Generated`);
  console.log(`- Recommendation: Included`);
}

main();
