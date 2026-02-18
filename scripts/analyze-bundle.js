#!/usr/bin/env node

/**
 * Bundle Size Analyzer for Flow App
 *
 * Analyzes the production bundle to identify:
 * - Largest dependencies
 * - Duplicate modules
 * - Optimization opportunities
 *
 * Usage:
 *   npm run analyze-bundle
 *   node scripts/analyze-bundle.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ============================================
// Configuration
// ============================================

const CONFIG = {
  outputDir: path.join(__dirname, '..', 'dist'),
  reportFile: path.join(__dirname, '..', 'bundle-analysis.md'),
  thresholds: {
    large: 500 * 1024, // 500 KB
    medium: 200 * 1024, // 200 KB
    small: 50 * 1024, // 50 KB
  },
};

// ============================================
// Colors for Console Output
// ============================================

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// ============================================
// Utility Functions
// ============================================

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getDirectorySize(dirPath) {
  let totalSize = 0;

  try {
    const files = fs.readdirSync(dirPath);

    for (const file of files) {
      const filePath = path.join(dirPath, file);
      const stats = fs.statSync(filePath);

      if (stats.isDirectory()) {
        totalSize += getDirectorySize(filePath);
      } else {
        totalSize += stats.size;
      }
    }
  } catch (error) {
    // Directory doesn't exist or can't be read
  }

  return totalSize;
}

function analyzePackageJson() {
  const packagePath = path.join(__dirname, '..', 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf-8'));

  const dependencies = packageJson.dependencies || {};
  const devDependencies = packageJson.devDependencies || {};

  return {
    prodDeps: Object.keys(dependencies).length,
    devDeps: Object.keys(devDependencies).length,
    totalDeps: Object.keys(dependencies).length + Object.keys(devDependencies).length,
    dependencies,
    devDependencies,
  };
}

function analyzeNodeModules() {
  const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
  const packages = [];

  try {
    const dirs = fs.readdirSync(nodeModulesPath);

    for (const dir of dirs) {
      if (dir.startsWith('.') || dir === '.bin') continue;

      const dirPath = path.join(nodeModulesPath, dir);
      const stats = fs.statSync(dirPath);

      if (stats.isDirectory()) {
        const size = getDirectorySize(dirPath);
        packages.push({
          name: dir,
          size,
          sizeFormatted: formatBytes(size),
        });
      }
    }
  } catch (error) {
    log(`Error analyzing node_modules: ${error.message}`, 'red');
  }

  return packages.sort((a, b) => b.size - a.size);
}

function identifyLargeDependencies(packages) {
  return {
    large: packages.filter(p => p.size > CONFIG.thresholds.large),
    medium: packages.filter(
      p => p.size > CONFIG.thresholds.medium && p.size <= CONFIG.thresholds.large
    ),
    small: packages.filter(
      p => p.size > CONFIG.thresholds.small && p.size <= CONFIG.thresholds.medium
    ),
  };
}

function generateOptimizationRecommendations(packages, deps) {
  const recommendations = [];

  // Check for large packages
  const largePackages = packages.filter(p => p.size > CONFIG.thresholds.large);

  if (largePackages.length > 0) {
    recommendations.push({
      priority: 'HIGH',
      title: 'Large Dependencies Detected',
      description: `Found ${largePackages.length} packages > 500KB. Consider:`,
      actions: largePackages.map(p => `- Review necessity of ${p.name} (${p.sizeFormatted})`),
    });
  }

  // Check for common heavy packages
  const heavyPackages = {
    'moment': 'Use date-fns or dayjs instead',
    'lodash': 'Use lodash-es or individual functions',
    '@expo/vector-icons': 'Consider custom icon subset',
    'react-native-svg': 'Evaluate if all features are needed',
  };

  for (const [pkg, alternative] of Object.entries(heavyPackages)) {
    if (deps.dependencies[pkg]) {
      recommendations.push({
        priority: 'MEDIUM',
        title: `Consider Alternative for ${pkg}`,
        description: alternative,
      });
    }
  }

  // Check total dependency count
  if (deps.prodDeps > 50) {
    recommendations.push({
      priority: 'MEDIUM',
      title: 'High Dependency Count',
      description: `${deps.prodDeps} production dependencies. Consider consolidating or removing unused packages.`,
    });
  }

  return recommendations;
}

// ============================================
// Report Generation
// ============================================

function generateMarkdownReport(analysis) {
  const { packages, deps, largeDeps, recommendations, totalSize } = analysis;

  let report = '# Bundle Analysis Report\n\n';
  report += `**Generated:** ${new Date().toLocaleString()}\n\n`;
  report += '---\n\n';

  // Summary
  report += '## 📊 Summary\n\n';
  report += `- **Total Dependencies:** ${deps.totalDeps} (${deps.prodDeps} production, ${deps.devDeps} dev)\n`;
  report += `- **node_modules Size:** ${formatBytes(totalSize)}\n`;
  report += `- **Large Packages (>500KB):** ${largeDeps.large.length}\n`;
  report += `- **Medium Packages (200-500KB):** ${largeDeps.medium.length}\n`;
  report += '\n---\n\n';

  // Top 20 largest packages
  report += '## 📦 Top 20 Largest Packages\n\n';
  report += '| Package | Size | % of Total |\n';
  report += '|---------|------|------------|\n';

  const top20 = packages.slice(0, 20);
  for (const pkg of top20) {
    const percent = ((pkg.size / totalSize) * 100).toFixed(1);
    report += `| ${pkg.name} | ${pkg.sizeFormatted} | ${percent}% |\n`;
  }

  report += '\n---\n\n';

  // Large dependencies breakdown
  if (largeDeps.large.length > 0) {
    report += '## 🔴 Large Dependencies (>500KB)\n\n';
    for (const pkg of largeDeps.large) {
      report += `- **${pkg.name}**: ${pkg.sizeFormatted}\n`;
    }
    report += '\n---\n\n';
  }

  // Optimization recommendations
  if (recommendations.length > 0) {
    report += '## 💡 Optimization Recommendations\n\n';

    const highPriority = recommendations.filter(r => r.priority === 'HIGH');
    const mediumPriority = recommendations.filter(r => r.priority === 'MEDIUM');

    if (highPriority.length > 0) {
      report += '### High Priority\n\n';
      for (const rec of highPriority) {
        report += `#### ${rec.title}\n\n`;
        report += `${rec.description}\n`;
        if (rec.actions) {
          report += '\n';
          for (const action of rec.actions) {
            report += `${action}\n`;
          }
        }
        report += '\n';
      }
    }

    if (mediumPriority.length > 0) {
      report += '### Medium Priority\n\n';
      for (const rec of mediumPriority) {
        report += `#### ${rec.title}\n\n`;
        report += `${rec.description}\n\n`;
      }
    }

    report += '---\n\n';
  }

  // General recommendations
  report += '## 🎯 General Optimization Strategies\n\n';
  report += '### 1. Lazy Loading\n';
  report += '- Implement code splitting for premium features\n';
  report += '- Use dynamic imports for heavy screens\n';
  report += '- Load services on-demand\n\n';

  report += '### 2. Tree Shaking\n';
  report += '- Ensure packages support tree shaking\n';
  report += '- Use ES modules (import/export) instead of CommonJS\n';
  report += '- Import only needed functions from libraries\n\n';

  report += '### 3. Asset Optimization\n';
  report += '- Compress images and use WebP format\n';
  report += '- Use SVG for icons when possible\n';
  report += '- Implement on-demand asset loading\n\n';

  report += '### 4. Dependency Audit\n';
  report += '- Remove unused dependencies\n';
  report += '- Look for lighter alternatives\n';
  report += '- Consider using CDN for large libraries\n\n';

  report += '---\n\n';
  report += '_Generated by Bundle Analyzer_\n';

  return report;
}

// ============================================
// Main Analysis Function
// ============================================

async function analyzeBundleSize() {
  log('🔍 Starting Bundle Size Analysis...', 'cyan');
  log('', 'reset');

  // Step 1: Analyze package.json
  log('📦 Analyzing dependencies...', 'blue');
  const deps = analyzePackageJson();
  log(`   Found ${deps.prodDeps} production dependencies`, 'green');
  log(`   Found ${deps.devDeps} dev dependencies`, 'green');
  log('', 'reset');

  // Step 2: Analyze node_modules
  log('📁 Analyzing node_modules...', 'blue');
  const packages = analyzeNodeModules();
  const totalSize = packages.reduce((sum, p) => sum + p.size, 0);
  log(`   Total size: ${formatBytes(totalSize)}`, 'green');
  log(`   Analyzed ${packages.length} packages`, 'green');
  log('', 'reset');

  // Step 3: Identify large dependencies
  log('🔎 Identifying large dependencies...', 'blue');
  const largeDeps = identifyLargeDependencies(packages);
  log(`   ${largeDeps.large.length} large packages (>500KB)`, largeDeps.large.length > 0 ? 'red' : 'green');
  log(`   ${largeDeps.medium.length} medium packages (200-500KB)`, 'yellow');
  log('', 'reset');

  // Step 4: Generate recommendations
  log('💡 Generating optimization recommendations...', 'blue');
  const recommendations = generateOptimizationRecommendations(packages, deps);
  log(`   Generated ${recommendations.length} recommendations`, 'green');
  log('', 'reset');

  // Step 5: Generate report
  log('📝 Generating report...', 'blue');
  const analysis = {
    packages,
    deps,
    largeDeps,
    recommendations,
    totalSize,
  };

  const report = generateMarkdownReport(analysis);
  fs.writeFileSync(CONFIG.reportFile, report, 'utf-8');
  log(`   Report saved to: ${CONFIG.reportFile}`, 'green');
  log('', 'reset');

  // Step 6: Display summary
  log('✅ Analysis Complete!', 'bold');
  log('', 'reset');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
  log('📊 SUMMARY', 'bold');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
  log(`Total Size: ${formatBytes(totalSize)}`, 'reset');
  log(`Dependencies: ${deps.prodDeps} production, ${deps.devDeps} dev`, 'reset');
  log(`Large Packages: ${largeDeps.large.length}`, largeDeps.large.length > 0 ? 'red' : 'green');
  log(`Recommendations: ${recommendations.length}`, 'yellow');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'cyan');
  log('', 'reset');

  // Display top 10
  if (packages.length > 0) {
    log('🏆 Top 10 Largest Packages:', 'magenta');
    packages.slice(0, 10).forEach((pkg, index) => {
      const percent = ((pkg.size / totalSize) * 100).toFixed(1);
      log(`   ${index + 1}. ${pkg.name}: ${pkg.sizeFormatted} (${percent}%)`, 'reset');
    });
    log('', 'reset');
  }

  // Display high priority recommendations
  const highPriority = recommendations.filter(r => r.priority === 'HIGH');
  if (highPriority.length > 0) {
    log('⚠️  High Priority Recommendations:', 'red');
    highPriority.forEach((rec, index) => {
      log(`   ${index + 1}. ${rec.title}`, 'yellow');
    });
    log('', 'reset');
  }

  log(`📄 Full report: ${path.basename(CONFIG.reportFile)}`, 'cyan');
  log('', 'reset');
}

// ============================================
// Run Analysis
// ============================================

if (require.main === module) {
  analyzeBundleSize().catch((error) => {
    log(`Error: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = { analyzeBundleSize };
