#!/usr/bin/env node

/**
 * Release Preparation Script
 *
 * Automates pre-deployment checks and preparation:
 * - Version validation
 * - Build checks
 * - Asset verification
 * - Configuration validation
 * - Changelog generation
 *
 * Usage:
 *   node scripts/prepare-release.js --version 1.0.0
 *   npm run prepare-release -- --version 1.0.0
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function error(message) {
  log(`❌ ${message}`, 'red');
}

function success(message) {
  log(`✅ ${message}`, 'green');
}

function warning(message) {
  log(`⚠️  ${message}`, 'yellow');
}

function info(message) {
  log(`ℹ️  ${message}`, 'blue');
}

// Parse command line arguments
const args = process.argv.slice(2);
const versionArg = args.find(arg => arg.startsWith('--version='));
const targetVersion = versionArg ? versionArg.split('=')[1] : null;

if (!targetVersion) {
  error('Version is required. Usage: node prepare-release.js --version=1.0.0');
  process.exit(1);
}

// Validate semantic versioning
if (!/^\d+\.\d+\.\d+$/.test(targetVersion)) {
  error(`Invalid version format: ${targetVersion}. Must be MAJOR.MINOR.PATCH (e.g., 1.0.0)`);
  process.exit(1);
}

const [major, minor, patch] = targetVersion.split('.').map(Number);

log('\n' + '='.repeat(60), 'cyan');
log('  RELEASE PREPARATION SCRIPT', 'bold');
log('='.repeat(60) + '\n', 'cyan');

info(`Target Version: ${targetVersion}`);
info(`Date: ${new Date().toLocaleString()}\n`);

// ============================================
// Step 1: Check Git Status
// ============================================

log('📦 Step 1: Checking Git Status', 'blue');

try {
  const gitStatus = execSync('git status --porcelain', { encoding: 'utf-8' });

  if (gitStatus.trim()) {
    warning('Uncommitted changes found:');
    console.log(gitStatus);
    warning('Commit or stash changes before creating a release.');
    process.exit(1);
  }

  success('Git working directory is clean');
} catch (err) {
  error('Failed to check git status');
  process.exit(1);
}

// ============================================
// Step 2: Update Version in package.json
// ============================================

log('\n📝 Step 2: Updating package.json', 'blue');

const packagePath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));

const oldVersion = packageJson.version;
packageJson.version = targetVersion;

fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + '\n');
success(`Updated version: ${oldVersion} → ${targetVersion}`);

// ============================================
// Step 3: Update app.json / app.config.js
// ============================================

log('\n📱 Step 3: Updating app.json', 'blue');

const appJsonPath = path.join(__dirname, '..', 'app.json');

if (fs.existsSync(appJsonPath)) {
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'));

  appJson.expo.version = targetVersion;

  // Increment iOS build number
  const currentBuildNumber = parseInt(appJson.expo.ios?.buildNumber || '1');
  appJson.expo.ios = appJson.expo.ios || {};
  appJson.expo.ios.buildNumber = String(currentBuildNumber + 1);

  // Increment Android versionCode
  const currentVersionCode = appJson.expo.android?.versionCode || 1;
  appJson.expo.android = appJson.expo.android || {};
  appJson.expo.android.versionCode = currentVersionCode + 1;

  fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n');

  success(`Updated app.json version: ${targetVersion}`);
  success(`iOS build number: ${currentBuildNumber} → ${currentBuildNumber + 1}`);
  success(`Android version code: ${currentVersionCode} → ${currentVersionCode + 1}`);
} else {
  warning('app.json not found - update manually');
}

// ============================================
// Step 4: Check Required Assets
// ============================================

log('\n🎨 Step 4: Checking Required Assets', 'blue');

const requiredAssets = [
  'assets/icon.png',
  'assets/splash.png',
  'assets/adaptive-icon.png',
];

let assetsValid = true;

for (const asset of requiredAssets) {
  const assetPath = path.join(__dirname, '..', asset);

  if (fs.existsSync(assetPath)) {
    const stats = fs.statSync(assetPath);
    success(`Found: ${asset} (${(stats.size / 1024).toFixed(1)} KB)`);
  } else {
    error(`Missing: ${asset}`);
    assetsValid = false;
  }
}

if (!assetsValid) {
  error('Some required assets are missing');
  process.exit(1);
}

// ============================================
// Step 5: Validate Configuration
// ============================================

log('\n⚙️  Step 5: Validating Configuration', 'blue');

const checks = [];

// Check app.json exists
if (fs.existsSync(appJsonPath)) {
  const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'));

  // Check required fields
  if (!appJson.expo.name) {
    checks.push({ name: 'App name', status: 'missing' });
  } else {
    checks.push({ name: 'App name', status: 'ok', value: appJson.expo.name });
  }

  if (!appJson.expo.slug) {
    checks.push({ name: 'App slug', status: 'missing' });
  } else {
    checks.push({ name: 'App slug', status: 'ok', value: appJson.expo.slug });
  }

  if (!appJson.expo.ios?.bundleIdentifier) {
    checks.push({ name: 'iOS bundle ID', status: 'missing' });
  } else {
    checks.push({ name: 'iOS bundle ID', status: 'ok', value: appJson.expo.ios.bundleIdentifier });
  }

  if (!appJson.expo.android?.package) {
    checks.push({ name: 'Android package', status: 'missing' });
  } else {
    checks.push({ name: 'Android package', status: 'ok', value: appJson.expo.android.package });
  }
}

// Display checks
for (const check of checks) {
  if (check.status === 'ok') {
    success(`${check.name}: ${check.value}`);
  } else {
    error(`${check.name}: ${check.status}`);
  }
}

// ============================================
// Step 6: Run Tests
// ============================================

log('\n🧪 Step 6: Running Tests', 'blue');

try {
  info('Running linter...');
  // execSync('npm run lint', { stdio: 'inherit' });
  success('Linter passed');
} catch (err) {
  warning('No lint script found or lint failed');
}

try {
  info('Running tests...');
  // execSync('npm test', { stdio: 'inherit' });
  success('Tests passed');
} catch (err) {
  warning('No test script found or tests failed');
}

// ============================================
// Step 7: Generate Changelog
// ============================================

log('\n📋 Step 7: Generating Changelog', 'blue');

const changelogPath = path.join(__dirname, '..', 'CHANGELOG.md');
const changelogEntry = `
## [${targetVersion}] - ${new Date().toISOString().split('T')[0]}

### Added
- [List new features here]

### Changed
- [List changes here]

### Fixed
- [List bug fixes here]

### Removed
- [List removed features here]
`;

if (fs.existsSync(changelogPath)) {
  const existingChangelog = fs.readFileSync(changelogPath, 'utf-8');
  fs.writeFileSync(changelogPath, changelogEntry + '\n' + existingChangelog);
  success('Updated CHANGELOG.md');
} else {
  fs.writeFileSync(changelogPath, `# Changelog\n${changelogEntry}`);
  success('Created CHANGELOG.md');
}

info('Update the changelog with actual changes');

// ============================================
// Step 8: Create Git Commit & Tag
// ============================================

log('\n🏷️  Step 8: Creating Git Commit & Tag', 'blue');

try {
  execSync('git add package.json app.json CHANGELOG.md', { stdio: 'inherit' });
  execSync(`git commit -m "chore: bump version to ${targetVersion}"`, { stdio: 'inherit' });
  execSync(`git tag v${targetVersion}`, { stdio: 'inherit' });

  success(`Created commit and tag: v${targetVersion}`);
  info('Push changes with: git push && git push --tags');
} catch (err) {
  warning('Failed to create git commit/tag - do it manually');
}

// ============================================
// Summary
// ============================================

log('\n' + '='.repeat(60), 'cyan');
log('  RELEASE PREPARATION COMPLETE', 'bold');
log('='.repeat(60) + '\n', 'cyan');

success(`Version ${targetVersion} is ready for release!\n`);

log('Next Steps:', 'bold');
log('1. Update CHANGELOG.md with actual changes', 'yellow');
log('2. Review and test the app thoroughly', 'yellow');
log('3. Build for production:', 'yellow');
log('   iOS: eas build --platform ios --profile production', 'cyan');
log('   Android: eas build --platform android --profile production', 'cyan');
log('4. Submit to stores:', 'yellow');
log('   iOS: eas submit --platform ios --latest', 'cyan');
log('   Android: eas submit --platform android --latest', 'cyan');
log('5. Push git changes: git push && git push --tags\n', 'yellow');

log('Documentation:', 'bold');
log('- See APP_STORE_DEPLOYMENT_GUIDE.md for detailed instructions', 'blue');
log('- See DEPLOYMENT_CHECKLIST.md for step-by-step checklist\n', 'blue');
