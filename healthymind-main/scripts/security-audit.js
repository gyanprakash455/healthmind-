const { execSync } = require('child_process');
const fs = require('fs');

/**
 * PHASE AC — Supply Chain Security
 * Dependency auditing script to be run in CI/CD.
 */

function runAudit() {
  console.log('🛡️ Starting Supply Chain Security Audit...\n');

  try {
    // 1. NPM Audit for known vulnerabilities
    console.log('--- NPM Audit ---');
    const auditOutput = execSync('npm audit --json', { encoding: 'utf8' });
    const audit = JSON.parse(auditOutput);
    
    if (audit.metadata.vulnerabilities.high > 0 || audit.metadata.vulnerabilities.critical > 0) {
      console.error(`❌ Found ${audit.metadata.vulnerabilities.high} high and ${audit.metadata.vulnerabilities.critical} critical vulnerabilities.`);
      process.exit(1);
    }
    console.log('✅ NPM Audit passed (no high/critical vulns).');

  } catch (error) {
    // npm audit returns non-zero if vulns found
    if (error.stdout) {
      const audit = JSON.parse(error.stdout);
      console.error(`❌ Vulnerabilities detected: ${JSON.stringify(audit.metadata.vulnerabilities, null, 2)}`);
      process.exit(1);
    }
    console.error('❌ NPM Audit failed to run.', error);
    process.exit(1);
  }

  // 2. Lockfile Integrity
  if (fs.existsSync('package-lock.json')) {
    console.log('\n--- Lockfile Integrity ---');
    console.log('✅ package-lock.json found.');
  } else {
    console.error('❌ CRITICAL: package-lock.json missing. Integrity cannot be verified.');
    process.exit(1);
  }

  console.log('\n✅ Supply Chain Audit Completed Successfully.');
}

runAudit();
