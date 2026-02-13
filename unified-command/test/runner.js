// Test runner for Unified Command Server
// Run with: node test/runner.js

const { spawn } = require('child_process');

function runTest(file) {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', [file], { cwd: __dirname });
    
    let stdout = '';
    let stderr = '';
    
    proc.stdout.on('data', d => { stdout += d.toString(); });
    proc.stderr.on('data', d => { stderr += d.toString(); });
    
    proc.on('close', code => {
      console.log(stdout);
      if (stderr) console.error(stderr);
      resolve({ file, code, stdout, stderr });
    });
  });
}

async function runAll() {
  console.log('🧪 Unified Command Test Suite');
  console.log('============================\n');
  
  const results = await Promise.all([
    runTest('./server.test.js'),
  ]);
  
  const allPassed = results.every(r => r.code === 0);
  
  console.log('\n============================');
  console.log(allPassed ? '✅ All tests passed!' : '❌ Some tests failed');
  process.exit(allPassed ? 0 : 1);
}

runAll();
