#!/usr/bin/env node
import { PRC_NIYAM_ITEMS } from '../checklist';
import fs from 'fs';
import path from 'path';

/**
 * Audit command - checks current project against PRC niyam checklist
 */
export function AuditCommand() {
  const projectDir = process.cwd();
  console.log(`\n🔍 PRC niyam Audit\n`);
  console.log(`Project directory: ${projectDir}\n`);

  let fastDone = 0,
    fastTotal = PRC_NIYAM_ITEMS.filter(i => i.category === 'FAST').length;
  let secureDone = 0,
    secureTotal = PRC_NIYAM_ITEMS.filter(i => i.category === 'SECURE').length;
  let reliableDone = 0,
    reliableTotal = PRC_NIYAM_ITEMS.filter(i => i.category === 'RELIABLE').length;
  let prettyDone = 0,
    prettyTotal = PRC_NIYAM_ITEMS.filter(i => i.category === 'PRETTY').length;
  let scalableDone = 0,
    scalableTotal = PRC_NIYAM_ITEMS.filter(i => i.category === 'SCALABLE').length;

  PRC_NIYAM_ITEMS.forEach(item => {
    item.implemented = detectImplementation(projectDir, item);
    item.status = item.implemented ? '✅' : '❌';

    // Count by category
    switch (item.category) {
      case 'FAST':
        if (item.implemented) fastDone++;
        break;
      case 'SECURE':
        if (item.implemented) secureDone++;
        break;
      case 'RELIABLE':
        if (item.implemented) reliableDone++;
        break;
      case 'PRETTY':
        if (item.implemented) prettyDone++;
        break;
      case 'SCALABLE':
        if (item.implemented) scalableDone++;
        break;
    }
  });

  // Print results by category
  const categories = [
    { name: '⚡ FAST', done: fastDone, total: fastTotal, items: PRC_NIYAM_ITEMS.filter(i => i.category === 'FAST') },
    { name: '🔒 SECURE', done: secureDone, total: secureTotal, items: PRC_NIYAM_ITEMS.filter(i => i.category === 'SECURE') },
    { name: '🛟 RELIABLE', done: reliableDone, total: reliableTotal, items: PRC_NIYAM_ITEMS.filter(i => i.category === 'RELIABLE') },
    { name: '✨ PRETTY', done: prettyDone, total: prettyTotal, items: PRC_NIYAM_ITEMS.filter(i => i.category === 'PRETTY') },
    { name: '📈 SCALABLE', done: scalableDone, total: scalableTotal, items: PRC_NIYAM_ITEMS.filter(i => i.category === 'SCALABLE') },
  ];

  categories.forEach(cat => {
    const percentage = Math.round((cat.done / cat.total) * 100);
    console.log(`${cat.name} (${cat.done}/${cat.total} - ${percentage}%)`);
    console.log('  ' + '─'.repeat(40));

    cat.items.forEach(item => {
      console.log(`  ${item.status} #${item.promptNumber}. ${item.title}`);
    });

    console.log();
  });

  // Summary
  const totalDone = PRC_NIYAM_ITEMS.filter(i => i.implemented).length;
  const totalPercentage = Math.round((totalDone / PRC_NIYAM_ITEMS.length) * 100);

  console.log('📊 Summary');
  console.log('  ' + '─'.repeat(40));
  console.log(`Total: ${totalDone}/${PRC_NIYAM_ITEMS.length} (${totalPercentage}%)`);
  console.log();

  // Missing items
  const missing = PRC_NIYAM_ITEMS.filter(i => !i.implemented);
  if (missing.length > 0) {
    console.log(`❌ ${missing.length} items missing:`);
    missing.forEach(item => {
      console.log(`   - #${item.promptNumber}. ${item.title} (${item.category})`);
    });
    console.log();
  }

  // Priority recommendation (SECURE first, per original advice)
  const secureMissing = missing.filter(i => i.category === 'SECURE');
  if (secureMissing.length > 0) {
    console.log('🔒 Priority: SECURE items missing - address these first!');
    console.log('   (Per original advice: "Pehle SECURE aur backups, phir baaki")');
    console.log();
  }
}

/**
 * Detect if a PRC niyam item is implemented in the project
 */
function detectImplementation(projectDir: string, item: typeof PRC_NIYAM_ITEMS[0]): boolean {
  const checkers: { [key: number]: (projectDir: string) => boolean } = {
    // ⚡ FAST checks
    1: (proj) => CheckFileExists(proj, ['redis.config', 'redis', 'cache']),
    2: (proj) => CheckPackageInPackageJson(proj, 'paginate') || CheckFileExists(proj, ['paginate', 'pagination']),
    3: (proj) => CheckFileExists(proj, ['brotli', 'compression']) || CheckPackageInPackageJson(proj, 'brotli'),
    4: (proj) => CheckFileExists(proj, ['lazyload', 'lazy-load', 'loading="lazy"']),
    5: (proj) => CheckCodePattern(proj, /join\s*\(\s*select/),
    6: (proj) => CheckFileExists(proj, ['webp', 'webp-converter']) || CheckPackageInPackageJson(proj, 'sharp'),
    7: (proj) => CheckCodePattern(proj, /setTimeout\(|debounce|throttle/) || CheckFileExists(proj, ['debounce', 'throttle']),

    // 🔒 SECURE checks
    8: (proj) => CheckNoApiKeysInCode(proj),
    9: (proj) => CheckPackageInPackageJson(proj, 'express-rate-limit') || CheckPackageInPackageJson(proj, 'rate-limit'),
    10: (proj) => CheckCodePattern(proj, /argon2\.hash|argon2id|argon2/),
    11: (proj) => CheckCodePattern(proj, /secure:\s*true|httpOnly/),
    12: (proj) => CheckCodePattern(proj, /\.replace|escape|parameterized|prepared/) || CheckFileExists(proj, ['sql', 'database']),
    13: (proj) => CheckCodePattern(proj, /role|permission|admin|user.*role/),

    // 🛟 RELIABLE checks
    14: (proj) => CheckFileExists(proj, ['rollback', 'migration:undo']),
    15: (proj) => CheckFileExists(proj, ['telemetry', 'monitoring', 'p95', 'latency']) || CheckPackageInPackageJson(proj, '@opentelemetry'),
    16: (proj) => CheckCodePattern(proj, /timeout|deadline/),
    17: (proj) => CheckFileExists(proj, ['backup', 's3', 'pg_dump']) || CheckPackageInPackageJson(proj, 'pg-backup'),
    18: (proj) => CheckPackageInPackageJson(proj, '@opentelemetry') || CheckFileExists(proj, ['opentelemetry', 'tracing']),
    19: (proj) => CheckFileExists(proj, ['test', '__tests__', '.test.']) || CheckPackageInPackageJson(proj, 'jest') || CheckPackageInPackageJson(proj, 'vitest'),

    // ✨ PRETTY checks
    20: (proj) => CheckFileExists(proj, ['responsive', 'media-query', '@media']),
    21: (proj) => CheckFileExists(proj, ['transition', 'animate', 'framer-motion']),
    22: (proj) => CheckFileExists(proj, ['skeleton', 'loader', 'skeleton-loader']),
    23: (proj) => CheckFileExists(proj, ['empty-state', 'empty-state', 'no-data']),
    24: (proj) => CheckCodePattern(proj, /dispatch|setState|useOptimistic/),
    25: (proj) => CheckCodePattern(proj, /layout-shift|CLS|cumulative-layout/),

    // 📈 SCALABLE checks
    26: (proj) => CheckFileExists(proj, ['queue', 'bull', 'agenda', 'bullmq']) || CheckPackageInPackageJson(proj, 'bull'),
    27: (proj) => CheckCodePattern(proj, /scale|horizontal|dynamically/),
    28: (proj) => CheckFileExists(proj, ['nginx', 'haproxy', 'load-balancer']) || CheckPackageInPackageJson(proj, 'lb-php') || CheckPackageInPackageJson(proj, 'express-load-balancer'),
    29: (proj) => CheckFileExists(proj, ['circuit-breaker', 'opossum', 'polka']) || CheckPackageInPackageJson(proj, 'opossum'),
    30: (proj) => CheckCodePattern(proj, /idempotent|key|token/),
    31: (proj) => CheckCodePattern(proj, /stateless|no-session|token-based/),
  };

  const checker = checkers[item.id];
  if (checker) {
    return checker(projectDir);
  }

  // Default: check for any relevant files
  return CheckGenericFiles(projectDir, item.title);
}

/**
 * Check if a file exists in the project (case-insensitive)
 */
function CheckFileExists(projectDir: string, possibleNames: string[]): boolean {
  try {
    const files = fs.readdirSync(projectDir);
    for (const name of possibleNames) {
      if (files.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
        return true;
      }
    }
    // Check subdirectories
    const subdirs = GetSubdirectories(projectDir);
    for (const subdir of subdirs) {
      const subFiles = fs.readdirSync(subdir);
      for (const name of possibleNames) {
        if (subFiles.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
          return true;
        }
      }
    }
  } catch (e) {
    // Directory doesn't exist or can't be read
  }
  return false;
}

/**
 * Get all subdirectories
 */
function GetSubdirectories(projectDir: string): string[] {
  const dirs: string[] = [];
  try {
    const entries = fs.readdirSync(projectDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        dirs.push(path.join(projectDir, entry.name));
      }
    }
  } catch (e) {}
  return dirs;
}

/**
 * Check if a package is in package.json
 */
function CheckPackageInPackageJson(projectDir: string, packageName: string): boolean {
  try {
    const packageJsonPath = path.join(projectDir, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
      return !!packageJson.dependencies?.[packageName] || !!packageJson.devDependencies?.[packageName];
    }
  } catch (e) {
    // Can't read package.json
  }
  return false;
}

/**
 * Check for code patterns
 */
function CheckCodePattern(projectDir: string, pattern: RegExp): boolean {
  try {
    const WalkDir = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          WalkDir(fullPath);
        } else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.js') || entry.name.endsWith('.jsx') || entry.name.endsWith('.tsx'))) {
          const content = fs.readFileSync(fullPath, 'utf-8');
          if (pattern.test(content)) {
            return true;
          }
        }
      }
      return false;
    };
    return WalkDir(projectDir);
  } catch (e) {
    return false;
  }
}

/**
 * Check if API keys are not hardcoded in the project
 */
function CheckNoApiKeysInCode(projectDir: string): boolean {
  try {
    const WalkDir = (dir: string): boolean => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && entry.name !== 'node_modules') {
          if (WalkDir(fullPath)) return true;
        } else if (entry.isFile() && entry.name.endsWith('.js')) {
          const content = fs.readFileSync(fullPath, 'utf-8');
          // Check for common API key patterns
          const apiKeyPatterns = [
            /api_key\s*=/,
            /apikey\s*=/,
            /STRIPE_KEY/,
            /SENDGRID_KEY/,
            /AWS_ACCESS_KEY/,
            /process\.env\.API_KEY/,
            /process\.env\.SECRET/,
          ];
          return apiKeyPatterns.some(p => p.test(content));
        }
      }
      return false;
    };
    // True if NO api keys found in code (meaning it's properly secured)
    return !WalkDir(projectDir);
  } catch (e) {
    return false;
  }
}

/**
 * Check for generic files related to the item
 */
function CheckGenericFiles(projectDir: string, itemTitle: string): boolean {
  const titleLower = itemTitle.toLowerCase();
  const filePatterns: RegExp[] = [
    /redis/i,
    /cache/i,
    /paginate|pagination/i,
    /brotli|compress/i,
    /lazy|load/i,
    /webp/i,
    /debounce|throttle/i,
    /api.?key|secret|token/i,
    /argon2|hash|argon2id/i,
    /secure|httpOnly/i,
    /sql|query|escape/i,
    /role|permission|rbac/i,
    /rollback|migration/i,
    /timeout|deadline/i,
    /backup|restore|s3|pg_dump/i,
    /opentelemetry|tracing|telemetry/i,
    /test|__tests__|\.test/i,
    /responsive|media.query|@media/i,
    /transition|animate|framer/i,
    /skeleton|loader/i,
    /empty.state|no.data/i,
    /dispatch|optimistic|setState/i,
    /layout.shift|CLS/i,
    /queue|bull|agenda|bullmq/i,
    /scale|horizontal|dynamically/i,
    /load.balancer|nginx|haproxy/i,
    /circuit.breaker|opossum|polka/i,
    /idempotent|key|token/i,
    /stateless|no.session|token.?based/i,
  ];

  for (const pattern of filePatterns) {
    if (pattern.test(itemTitle)) {
      return CheckFileExists(projectDir, ['config', 'setup', 'init']);
    }
  }
  return CheckFileExists(projectDir, ['config', 'setup', 'init']);
}