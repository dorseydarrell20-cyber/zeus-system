#!/usr/bin/env node
/**
 * CLAUDE CODE WRAPPER SCRIPT
 * 
 * Purpose: Simplify Claude Code CLI usage with preset configurations,
 * common patterns, and project-aware defaults.
 * 
 * Usage:
 *   node scripts/claude-code-wrapper.js --task "fix bug" --project myapp
 *   node scripts/claude-code-wrapper.js --interactive
 *   node scripts/claude-code-wrapper.js --quick-fix
 * 
 * Features:
 * - Project-aware defaults
 * - Common task patterns (fix, build, test, review)
 * - Cost-optimized model selection
 * - Automatic PR creation support
 * - Session summary generation
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Configuration
const CONFIG = {
  defaultModel: 'minimax/MiniMax-M2.1',
  codingModel: 'claude-code',  // For heavy coding tasks
  quickModel: 'minimax/MiniMax-M2.1',
  workdir: process.cwd(),
  outputDir: path.join(process.cwd(), 'claude-output'),
};

// Task patterns
const TASK_PATTERNS = {
  fix: {
    description: 'Bug fix with minimal context',
    model: 'minimax/MiniMax-M2.1',
    flags: ['--no-think', '--brief']
  },
  build: {
    description: 'Feature build with full context',
    model: 'claude-code',
    flags: ['--think', '--verbose']
  },
  review: {
    description: 'Code review and analysis',
    model: 'minimax/MiniMax-M2.1',
    flags: ['--think', '--analyze']
  },
  refactor: {
    description: 'Refactoring task',
    model: 'claude-code',
    flags: ['--think', '--safe']
  },
  test: {
    description: 'Test writing and execution',
    model: 'minimax/MiniMax-M2.1',
    flags: ['--verify']
  }
};

/**
 * Parse command line arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    task: null,
    project: null,
    pattern: 'build',
    interactive: false,
    quick: false,
    dryRun: false,
    model: null,
    flags: []
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--task' || arg === '-t') {
      config.task = args[++i];
    } else if (arg === '--project' || arg === '-p') {
      config.project = args[++i];
    } else if (arg === '--pattern' || arg === '-m') {
      config.pattern = args[++i];
    } else if (arg === '--interactive' || arg === '-i') {
      config.interactive = true;
    } else if (arg === '--quick' || arg === '-q') {
      config.quick = true;
    } else if (arg === '--dry-run') {
      config.dryRun = true;
    } else if (arg === '--model') {
      config.model = args[++i];
    } else if (arg.startsWith('--')) {
      config.flags.push(arg);
    }
  }

  // Quick mode shortcuts
  if (config.quick) {
    config.pattern = 'fix';
    config.model = CONFIG.quickModel;
  }

  // Auto-detect pattern from task description
  if (!config.pattern && config.task) {
    const taskLower = config.task.toLowerCase();
    if (taskLower.includes('fix') || taskLower.includes('bug') || taskLower.includes('error')) {
      config.pattern = 'fix';
    } else if (taskLower.includes('test') || taskLower.includes('spec')) {
      config.pattern = 'test';
    } else if (taskLower.includes('review') || taskLower.includes('audit')) {
      config.pattern = 'review';
    } else if (taskLower.includes('refactor') || taskLower.includes('rewrite')) {
      config.pattern = 'refactor';
    }
  }

  return config;
}

/**
 * Get the appropriate model for the task
 */
function getModel(config) {
  if (config.model) return config.model;
  
  const pattern = TASK_PATTERNS[config.pattern];
  return pattern?.model || CONFIG.defaultModel;
}

/**
 * Build the Claude Code command
 */
function buildCommand(config) {
  const model = getModel(config);
  const pattern = TASK_PATTERNS[config.pattern] || {};
  
  let cmd = ['npx', 'claude-code', '--model', model];
  
  // Add pattern-specific flags
  if (pattern.flags) {
    cmd.push(...pattern.flags);
  }
  
  // Add custom flags
  cmd.push(...config.flags);
  
  // Add task description
  if (config.task) {
    cmd.push(config.task);
  }
  
  return cmd;
}

/**
 * Execute the Claude Code command
 */
function execute(command, config) {
  console.log('🤖 CLAUDE CODE WRAPPER');
  console.log('='.repeat(50));
  console.log(`Model: ${getModel(config)}`);
  console.log(`Pattern: ${config.pattern}`);
  console.log(`Task: ${config.task || '(interactive)'}`);
  console.log(`Working Directory: ${CONFIG.workdir}`);
  console.log('='.repeat(50));
  
  if (config.dryRun) {
    console.log('\n🔍 DRY RUN - Command would be:');
    console.log(command.join(' '));
    return;
  }
  
  // Ensure output directory exists
  if (!fs.existsSync(CONFIG.outputDir)) {
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  }
  
  const proc = spawn(command[0], command.slice(1), {
    stdio: ['pipe', 'pipe', 'pipe'],
    cwd: CONFIG.workdir,
    env: { ...process.env }
  });
  
  let stdout = '';
  let stderr = '';
  
  proc.stdout.on('data', (data) => {
    const text = data.toString();
    stdout += text;
    process.stdout.write(text);
  });
  
  proc.stderr.on('data', (data) => {
    const text = data.toString();
    stderr += text;
    process.stderr.write(text);
  });
  
  proc.on('close', (code) => {
    console.log('\n' + '='.repeat(50));
    console.log(`Exit code: ${code}`);
    
    // Generate session summary
    if (stdout || stderr) {
      const summary = generateSummary(stdout, stderr, config);
      const summaryPath = path.join(CONFIG.outputDir, `session-${Date.now()}.md`);
      fs.writeFileSync(summaryPath, summary);
      console.log(`📝 Session summary saved to: ${summaryPath}`);
    }
    
    process.exit(code);
  });
  
  proc.on('error', (err) => {
    console.error('❌ Failed to execute:', err.message);
    process.exit(1);
  });
}

/**
 * Generate a session summary
 */
function generateSummary(stdout, stderr, config) {
  return `# Claude Code Session Summary
  
Date: ${new Date().toISOString()}
Pattern: ${config.pattern}
Model: ${getModel(config)}
Task: ${config.task || '(interactive)'}

## Output Summary
- Stdout length: ${stdout.length} chars
- Stderr length: ${stderr.length} chars
- Exit code: ${process.exitCode}

## Commands Run
\`\`\`bash
${command?.join(' ') || 'N/A'}
\`\`\`

## Notes
Generated by Claude Code Wrapper
`;
}

/**
 * Interactive mode - prompt for task details
 */
function interactiveMode() {
  console.log('\n🎯 Interactive Mode');
  console.log('Available patterns:', Object.keys(TASK_PATTERNS).join(', '));
  
  // For simplicity, we'll just run with defaults
  // In a full implementation, this would use readline for prompting
  return {
    task: 'Enter your task description',
    pattern: 'build'
  };
}

/**
 * Main entry point
 */
function main() {
  const config = parseArgs();
  
  // Interactive mode
  if (config.interactive) {
    const interactiveConfig = interactiveMode();
    Object.assign(config, interactiveConfig);
  }
  
  // Validate
  if (!config.task && !config.interactive) {
    console.log('❌ Error: Task description required');
    console.log('Usage: node scripts/claude-code-wrapper.js --task "fix login bug"');
    console.log('       node scripts/claude-code-wrapper.js --quick "fix css"');
    console.log('       node scripts/claude-code-wrapper.js --interactive');
    process.exit(1);
  }
  
  const command = buildCommand(config);
  execute(command, config);
}

// Export for programmatic use
module.exports = {
  parseArgs,
  buildCommand,
  execute,
  TASK_PATTERNS,
  CONFIG
};

// Run if called directly
if (require.main === module) {
  main();
}
