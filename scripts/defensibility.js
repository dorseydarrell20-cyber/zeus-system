#!/usr/bin/env node
/**
 * DEFENSIBILITY SCORER - AI Application Moat Analysis
 * 
 * What it does:
 * 1. Evaluates AI applications against 5 defensibility parameters
 * 2. Scores applications on data moats, physical integration, workflow embedding, specialized architecture, network effects
 * 3. Identifies vulnerabilities to foundation model commoditization
 * 4. Recommends improvements to strengthen defensibility
 * 5. Integrates into SaaS Idea Radar pipeline
 * 
 * Usage: node scripts/defensibility.js --idea "AI app idea" --scorecard
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\Zeus2\\clawd';
const OUTPUT_FILE = join(WORKSPACE, 'DEFENSIBILITY_ANALYSIS.md');
const INPUT_FILE = process.argv.includes('--input')
  ? process.argv[process.argv.indexOf('--input') + 1]
  : null;
const IDEA = process.argv.includes('--idea') 
  ? process.argv[process.argv.indexOf('--idea') + 1] 
  : 'creators AI assistant';

// ============== DEFENSIBILITY FRAMEWORK ==============

const DEFENSIBILITY_PARAMS = {
  dataMoat: {
    name: 'Unique Data Moats',
    weight: 4,
    description: 'Proprietary data that foundation models cannot access',
    criteria: [
      {
        factor: 'Proprietary Dataset',
        question: 'Does the app generate/collect data that users dont have access to?',
        weight: 3,
        maxScore: 15
      },
      {
        factor: 'Domain-Specific Knowledge',
        question: 'Does it require years of specialized expertise to build?',
        weight: 2,
        maxScore: 10
      },
      {
        factor: 'Real-Time Data Streams',
        question: 'Does it collect continuous data from sensors, IoT, or specialized sources?',
        weight: 2,
        maxScore: 10
      }
    ]
  },
  physicalIntegration: {
    name: 'Physical World Integration',
    weight: 3,
    description: 'Integration with atoms, not just bits',
    criteria: [
      {
        factor: 'Hardware Dependencies',
        question: 'Is the app tied to specific sensors, robotics, or manufacturing equipment?',
        weight: 3,
        maxScore: 15
      },
      {
        factor: 'Real-World Feedback Loops',
        question: 'Does it learn from physical interactions and environmental data?',
        weight: 2,
        maxScore: 10
      },
      {
        factor: 'Geographic Specificity',
        question: 'Is the solution tied to specific locations or physical contexts?',
        weight: 1,
        maxScore: 5
      }
    ]
  },
  workflowEmbedding: {
    name: 'Workflow & Process Embedding',
    weight: 3,
    description: 'Deep integration into enterprise processes',
    criteria: [
      {
        factor: 'Enterprise Integration',
        question: 'Does the app become integral to existing business processes?',
        weight: 3,
        maxScore: 15
      },
      {
        factor: 'Regulatory Compliance',
        question: 'Does it navigate complex regulatory environments?',
        weight: 2,
        maxScore: 10
      },
      {
        factor: 'Multi-Stakeholder Orchestration',
        question: 'Does it coordinate between multiple parties with different access levels?',
        weight: 1,
        maxScore: 5
      }
    ]
  },
  specializedArchitecture: {
    name: 'Specialized Model Architecture',
    weight: 3,
    description: 'Unique technical approaches that are hard to replicate',
    criteria: [
      {
        factor: 'Domain-Specific Fine-Tuning',
        question: 'Are models trained on proprietary datasets for specific use cases?',
        weight: 3,
        maxScore: 15
      },
      {
        factor: 'Multi-Modal Integration',
        question: 'Does it combine text, image, sensor, and other data types uniquely?',
        weight: 2,
        maxScore: 10
      },
      {
        factor: 'Real-Time Processing',
        question: 'Does it require immediate responses that general models cannot provide?',
        weight: 2,
        maxScore: 10
      }
    ]
  },
  networkEffects: {
    name: 'Network Effects & Community',
    weight: 2,
    description: 'Value that increases with user participation',
    criteria: [
      {
        factor: 'User-Generated Content Loops',
        question: 'Do users create value for other users?',
        weight: 3,
        maxScore: 15
      },
      {
        factor: 'Professional Networks',
        question: 'Does the app become more valuable as more domain experts join?',
        weight: 2,
        maxScore: 10
      },
      {
        factor: 'Marketplace Dynamics',
        question: 'Does it benefit from two-sided market scale effects?',
        weight: 1,
        maxScore: 5
      }
    ]
  }
};

// ============== VULNERABILITY ASSESSMENT ==============

const VULNERABILITY_TYPES = {
  wrapper: {
    name: 'Simple Wrapper Vulnerability',
    description: 'App could be replicated with a single API call',
    severity: 'critical',
    indicators: [
      'Core functionality is just calling an LLM API',
      'No proprietary data or unique insights',
      'User interface is the only differentiation',
      'Value proposition could be met by ChatGPT plus existing tools'
    ],
    mitigation: 'Add proprietary data, specialize for a domain, or embed deeply in workflows'
  },
  commoditization: {
    name: 'Foundation Model Commoditization',
    description: 'Foundation models expanding native capabilities',
    severity: 'high',
    indicators: [
      'App relies on features that LLMs are rapidly adding',
      'No unique model architecture or fine-tuning',
      'Solving problems that are general LLM use cases',
      'Competitive advantage is prompt engineering only'
    ],
    mitigation: 'Build unique data moats, specialize in domains, or integrate with physical world'
  },
  timing: {
    name: 'Timing Vulnerability',
    description: 'Window of opportunity closing',
    severity: 'medium',
    indicators: [
      'Large companies are entering the space',
      'Open source alternatives are emerging',
      'Market is consolidating around a few players',
      'Technology is becoming commoditized quickly'
    ],
    mitigation: 'Accelerate data collection, deepen integrations, or pivot to defensible areas'
  },
  integration: {
    name: 'Integration Debt',
    description: 'Shallow integration makes switching easy',
    severity: 'medium',
    indicators: [
      'No deep enterprise integrations',
      'Users can easily replace the app',
      'No unique data or workflow lock-in',
      'Low switching costs for users'
    ],
    mitigation: 'Embed deeply in workflows, create data moats, or build network effects'
  }
};

// ============== ANALYSIS GENERATORS ==============

function scoreDefensibility(idea) {
  const scores = {};
  let totalScore = 0;
  let maxTotal = 0;
  
  // Simulated scoring based on idea characteristics
  const ideaLower = idea.toLowerCase();
  
  // Data Moat scoring
  let dataScore = 0;
  if (ideaLower.includes('data') || ideaLower.includes('analytics') || ideaLower.includes('metrics') || ideaLower.includes('ai') || ideaLower.includes('assistant')) dataScore += 8;
  if (ideaLower.includes('real-time') || ideaLower.includes('stream') || ideaLower.includes('live')) dataScore += 6;
  if (ideaLower.includes('domain') || ideaLower.includes('specialized') || ideaLower.includes('expert') || ideaLower.includes('creator')) dataScore += 5;
  if (ideaLower.includes('proprietary') || ideaLower.includes('unique') || ideaLower.includes('custom')) dataScore += 6;
  dataScore += 10; // Base score for AI apps
  scores.dataMoat = Math.min(35, dataScore);
  
  // Physical Integration scoring
  let physicalScore = 0;
  if (ideaLower.includes('sensor') || ideaLower.includes('hardware') || ideaLower.includes('robot')) physicalScore += 10;
  if (ideaLower.includes('manufacturing') || ideaLower.includes('industrial') || ideaLower.includes('logistics')) physicalScore += 8;
  if (ideaLower.includes('physical') || ideaLower.includes('world') || ideaLower.includes('environment')) physicalScore += 5;
  if (ideaLower.includes('device') || ideaLower.includes('embedded') || ideaLower.includes('iot')) physicalScore += 7;
  physicalScore += 5; // Base score
  scores.physicalIntegration = Math.min(30, physicalScore);
  
  // Workflow Embedding scoring
  let workflowScore = 0;
  if (ideaLower.includes('enterprise') || ideaLower.includes('business') || ideaLower.includes('workflow') || ideaLower.includes('process')) workflowScore += 10;
  if (ideaLower.includes('compliance') || ideaLower.includes('regulatory') || ideaLower.includes('legal')) workflowScore += 8;
  if (ideaLower.includes('multi') || ideaLower.includes('team') || ideaLower.includes('collaboration') || ideaLower.includes('assistant')) workflowScore += 5;
  if (ideaLower.includes('integration') || ideaLower.includes('embed') || ideaLower.includes('automate')) workflowScore += 7;
  workflowScore += 5; // Base score
  scores.workflowEmbedding = Math.min(30, workflowScore);
  
  // Specialized Architecture scoring
  let archScore = 0;
  if (ideaLower.includes('fine-tune') || ideaLower.includes('train') || ideaLower.includes('custom model') || ideaLower.includes('model')) archScore += 12;
  if (ideaLower.includes('multi-modal') || ideaLower.includes('image') || ideaLower.includes('audio') || ideaLower.includes('video')) archScore += 8;
  if (ideaLower.includes('real-time') || ideaLower.includes('latency') || ideaLower.includes('edge') || ideaLower.includes('fast')) archScore += 5;
  if (ideaLower.includes('ai') || ideaLower.includes('assistant') || ideaLower.includes('intelligent')) archScore += 5;
  archScore += 5; // Base score
  scores.specializedArchitecture = Math.min(35, archScore);
  
  // Network Effects scoring
  let networkScore = 0;
  if (ideaLower.includes('community') || ideaLower.includes('network') || ideaLower.includes('platform')) networkScore += 12;
  if (ideaLower.includes('marketplace') || ideaLower.includes('two-sided') || ideaLower.includes('users') || ideaLower.includes('social')) networkScore += 8;
  if (ideaLower.includes('content') || ideaLower.includes('user-generated') || ideaLower.includes('collaborative')) networkScore += 5;
  if (ideaLower.includes('share') || ideaLower.includes('collaborate') || ideaLower.includes('team')) networkScore += 5;
  networkScore += 5; // Base score
  scores.networkEffects = Math.min(30, networkScore);
  
  totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
  maxTotal = 160;
  
  return {
    scores,
    totalScore,
    maxTotal,
    percentage: Math.round((totalScore / maxTotal) * 100),
    rating: totalScore >= 100 ? 'Strong' : totalScore >= 70 ? 'Moderate' : 'Weak'
  };
}

function assessVulnerabilities(idea) {
  const ideaLower = idea.toLowerCase();
  const vulnerabilities = [];
  
  // Check for wrapper vulnerability
  if (ideaLower.includes('chat') || ideaLower.includes('wrapper') || ideaLower.includes('interface')) {
    vulnerabilities.push({
      ...VULNERABILITY_TYPES.wrapper,
      present: true
    });
  }
  
  // Check for commoditization vulnerability
  if (ideaLower.includes('content generation') || ideaLower.includes('writing') || ideaLower.includes('image generation')) {
    vulnerabilities.push({
      ...VULNERABILITY_TYPES.commoditization,
      present: true
    });
  }
  
  // Check for integration vulnerability
  if (!ideaLower.includes('enterprise') && !ideaLower.includes('workflow') && !ideaLower.includes('integration')) {
    vulnerabilities.push({
      ...VULNERABILITY_TYPES.integration,
      present: true
    });
  }
  
  return vulnerabilities;
}

function generateRecommendations(defensibility, vulnerabilities, idea) {
  const recommendations = [];
  
  // Based on low scores
  if (defensibility.scores.dataMoat < 20) {
    recommendations.push({
      area: 'Data Moat',
      action: 'Start collecting proprietary data immediately',
      priority: 'high',
      tactics: [
        'Implement data capture in every user interaction',
        'Partner with data-rich organizations',
        'Build real-time data collection from sensors or APIs',
        'Create domain-specific datasets through expert labeling'
      ]
    });
  }
  
  if (defensibility.scores.physicalIntegration < 15) {
    recommendations.push({
      area: 'Physical Integration',
      action: 'Consider hardware or physical-world connections',
      priority: 'medium',
      tactics: [
        'Partner with hardware companies',
        'Integrate with IoT sensors or industrial equipment',
        'Build real-world feedback loops into the product',
        'Target industries with physical workflows (manufacturing, logistics)'
      ]
    });
  }
  
  if (defensibility.scores.workflowEmbedding < 15) {
    recommendations.push({
      area: 'Workflow Embedding',
      action: 'Deepen enterprise integration',
      priority: 'high',
      tactics: [
        'Build integrations with common enterprise tools',
        'Target specific industries with compliance needs',
        'Create multi-stakeholder orchestration features',
        'Become indispensable to core business processes'
      ]
    });
  }
  
  if (defensibility.scores.specializedArchitecture < 20) {
    recommendations.push({
      area: 'Specialized Architecture',
      action: 'Invest in unique model capabilities',
      priority: 'medium',
      tactics: [
        'Fine-tune models on proprietary data',
        'Build multi-modal capabilities',
        'Optimize for real-time or edge processing',
        'Create domain-specific model architectures'
      ]
    });
  }
  
  if (defensibility.scores.networkEffects < 15) {
    recommendations.push({
      area: 'Network Effects',
      action: 'Build community and marketplace dynamics',
      priority: 'low',
      tactics: [
        'Add user-generated content features',
        'Create professional network effects',
        'Implement marketplace or two-sided dynamics',
        'Build features that improve with more users'
      ]
    });
  }
  
  // Address vulnerabilities
  vulnerabilities.forEach(v => {
    recommendations.push({
      area: `Address ${v.name}`,
      action: `Mitigate ${v.severity} vulnerability`,
      priority: v.severity === 'critical' ? 'critical' : 'high',
      tactics: [v.mitigation]
    });
  });
  
  return recommendations;
}

function generateStrategicGuidance(defensibility) {
  const focusAreas = [
    {
      area: 'Industrial AI',
      description: 'Manufacturing, energy, logistics with hardware integration',
      match: defensibility.scores.physicalIntegration > 15 || defensibility.scores.workflowEmbedding > 15
    },
    {
      area: 'Healthcare AI',
      description: 'Diagnostic tools with proprietary medical data and regulatory compliance',
      match: defensibility.scores.dataMoat > 20 && defensibility.scores.workflowEmbedding > 10
    },
    {
      area: 'Robotics & Automation',
      description: 'Physical world applications requiring real-time sensor integration',
      match: defensibility.scores.physicalIntegration > 20
    },
    {
      area: 'Specialized Professional Tools',
      description: 'Legal, financial, or scientific applications with deep domain expertise',
      match: defensibility.scores.dataMoat > 15 && defensibility.scores.specializedArchitecture > 15
    },
    {
      area: 'World Models & Simulation',
      description: 'Bridging digital-physical gaps for training and prediction',
      match: defensibility.scores.physicalIntegration > 10 && defensibility.scores.specializedArchitecture > 15
    }
  ];
  
  const avoidAreas = [
    {
      area: 'Simple Chat Interfaces',
      reason: 'Vulnerable to foundation model expansion'
    },
    {
      area: 'Single API Call Apps',
      reason: 'No moat, easily replicated'
    },
    {
      area: 'Pure Content Generation',
      reason: 'Commoditizing rapidly'
    }
  ];
  
  return { focusAreas, avoidAreas };
}

// ============== MAIN REPORT GENERATOR ==============

function generateDefensibilityReport(idea) {
  const defensibility = scoreDefensibility(idea);
  const vulnerabilities = assessVulnerabilities(idea);
  const recommendations = generateRecommendations(defensibility, vulnerabilities, idea);
  const strategic = generateStrategicGuidance(defensibility);
  
  const report = `# 🛡️ DEFENSIBILITY ANALYSIS - ${idea}

**Generated:** ${new Date().toLocaleString()}
**Idea:** ${idea}

---

## 📊 DEFENSIBILITY SCORE

### Overall Assessment

| Metric | Value |
|--------|-------|
| **Total Score** | ${defensibility.totalScore}/${defensibility.maxTotal} |
| **Percentage** | ${defensibility.percentage}% |
| **Rating** | ${defensibility.rating.toUpperCase()} |

### Score Breakdown

| Parameter | Score | Max | Assessment |
|-----------|-------|-----|------------|
| **Unique Data Moats** | ${defensibility.scores.dataMoat}/35 | ${DEFENSIBILITY_PARAMS.dataMoat.weight * 10} | ${defensibility.scores.dataMoat >= 25 ? '✅ Strong' : defensibility.scores.dataMoat >= 15 ? '🟡 Moderate' : '🔴 Weak'} |
| **Physical Integration** | ${defensibility.scores.physicalIntegration}/30 | ${DEFENSIBILITY_PARAMS.physicalIntegration.weight * 10} | ${defensibility.scores.physicalIntegration >= 20 ? '✅ Strong' : defensibility.scores.physicalIntegration >= 10 ? '🟡 Moderate' : '🔴 Weak'} |
| **Workflow Embedding** | ${defensibility.scores.workflowEmbedding}/30 | ${DEFENSIBILITY_PARAMS.workflowEmbedding.weight * 10} | ${defensibility.scores.workflowEmbedding >= 20 ? '✅ Strong' : defensibility.scores.workflowEmbedding >= 10 ? '🟡 Moderate' : '🔴 Weak'} |
| **Specialized Architecture** | ${defensibility.scores.specializedArchitecture}/35 | ${DEFENSIBILITY_PARAMS.specializedArchitecture.weight * 10} | ${defensibility.scores.specializedArchitecture >= 25 ? '✅ Strong' : defensibility.scores.specializedArchitecture >= 15 ? '🟡 Moderate' : '🔴 Weak'} |
| **Network Effects** | ${defensibility.scores.networkEffects}/30 | ${DEFENSIBILITY_PARAMS.networkEffects.weight * 10} | ${defensibility.scores.networkEffects >= 20 ? '✅ Strong' : defensibility.scores.networkEffects >= 10 ? '🟡 Moderate' : '🔴 Weak'} |

---

## ⚠️ VULNERABILITY ASSESSMENT

${vulnerabilities.length > 0 ? vulnerabilities.map(v => `
### ${v.name} (${v.severity.toUpperCase()} Severity)

**Description:** ${v.description}

**Indicators:**
${v.indicators.map(i => `- ${i}`).join('\n')}

**Mitigation:** ${v.mitigation}
`).join('\n') : '✅ No critical vulnerabilities identified'}

---

## 🎯 RECOMMENDATIONS

${recommendations.map((r, i) => `
### ${i + 1}. ${r.area}: ${r.action}

**Priority:** ${r.priority.toUpperCase()}

**Tactics:**
${r.tactics.map(t => `- ${t}`).join('\n')}
`).join('\n')}

---

## 🎯 STRATEGIC GUIDANCE

### Recommended Focus Areas
${strategic.focusAreas.filter(f => f.match).map(f => `
- **${f.area}**
  ${f.description}
`).join('\n') || '- General AI applications (no specific focus identified)'}

### Areas to Avoid
${strategic.avoidAreas.map(a => `
- **${a.area}**
  Reason: ${a.reason}
`).join('\n')}

---

## 💡 CORE INSIGHT

> *"The white space isn't in building another AI wrapper—it's in finding the intersection of AI capabilities with unique, defensible assets that create genuine competitive moats."*

**Key Parameters for Defensible AI:**

1. **Unique Data Moats** - Proprietary datasets, domain knowledge, real-time streams
2. **Physical World Integration** - Hardware dependencies, real-world feedback, geographic specificity
3. **Workflow Embedding** - Enterprise integration, regulatory compliance, multi-stakeholder orchestration
4. **Specialized Architecture** - Domain-specific fine-tuning, multi-modal integration, real-time processing
5. **Network Effects** - User-generated content, professional networks, marketplace dynamics

---

## 📚 NEXT STEPS

### Immediate (This Week)
1. [ ] Address critical vulnerabilities identified
2. [ ] Prioritize data collection strategy
3. [ ] Evaluate physical integration opportunities

### Short-Term (1-3 months)
1. [ ] Implement recommendations for lowest-scoring parameters
2. [ ] Build integrations that create workflow embedding
3. [ ] Start proprietary data moat creation

### Long-Term (3-12 months)
1. [ ] Achieve defensibility score of 100+ (62.5%)
2. [ ] Establish network effects if applicable
3. [ ] Deepen domain expertise and specialization

---

## 🎒 APPENDIX: DEFENSIBILITY FRAMEWORK

### Five Critical Parameters (from Yishan Wong's Thesis)

| Parameter | Weight | Description |
|-----------|--------|-------------|
| Unique Data Moats | 4x | Proprietary data, domain knowledge, real-time streams |
| Physical Integration | 3x | Hardware, real-world feedback, geographic data |
| Workflow Embedding | 3x | Enterprise integration, compliance, orchestration |
| Specialized Architecture | 3x | Fine-tuning, multi-modal, real-time processing |
| Network Effects | 2x | User content, professional networks, marketplaces |

### Vulnerability Types

| Vulnerability | Severity | Description |
|--------------|-----------|-------------|
| Simple Wrapper | Critical | Replicable with single API call |
| Commoditization | High | Foundation models expanding capabilities |
| Timing | Medium | Window of opportunity closing |
| Integration Debt | Medium | Shallow integration, easy replacement |

---

*Generated by Defensibility Scorer*
*Run: \`node scripts/defensibility.js --idea "Your AI App"\`*
`;

  return report;
}

function main() {
  console.log('\n🛡️ DEFENSIBILITY ANALYZER\n');
  console.log(`💡 Idea: ${IDEA}\n`);
  
  console.log('🔍 Analyzing defensibility parameters...\n');
  
  const report = generateDefensibilityReport(IDEA);
  writeFileSync(OUTPUT_FILE, report);
  
  console.log('✅ DEFENSIBILITY ANALYSIS GENERATED\n');
  console.log(`📖 Read full report: cat ${OUTPUT_FILE}\n`);
  
  console.log('📊 KEY OUTPUTS:');
  console.log('   - Defensibility score (0-160)');
  console.log('   - Parameter breakdown (5 areas)');
  console.log('   - Vulnerability assessment');
  console.log('   - Actionable recommendations');
  console.log('   - Strategic focus areas\n');
  
  console.log('---');
  console.log('DEFENSIBILITY ANALYSIS COMPLETE');
  console.log(`- Idea: ${IDEA}`);
  console.log(`- Score: See report`);
  console.log(`- Vulnerabilities: Identified`);
  console.log(`- Recommendations: Included`);
}

main();
