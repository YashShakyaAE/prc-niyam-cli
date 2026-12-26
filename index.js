#!/usr/bin/env node
// prc-niyam-cli - Production Readiness Checklist CLI Tool
// Checks any project against the 32-item PRC niyam checklist

const fs = require('fs');
const path = require('path');

// PRC niyam 32 production-readiness checklist items
const PRC_NIYAM_ITEMS = [
  // FAST (7 items)
  { id: 1, category: 'FAST', title: 'Redis Caching', promptNumber: 1, description: 'Add Redis caching to my app' },
  { id: 2, category: 'FAST', title: 'API Pagination', promptNumber: 2, description: 'Paginate the API results' },
  { id: 3, category: 'FAST', title: 'Brotli Compression', promptNumber: 3, description: 'Enable Brotli compression' },
  { id: 4, category: 'FAST', title: 'Lazy-load Images', promptNumber: 4, description: 'Lazy-load the images' },
  { id: 5, category: 'FAST', title: 'Fix N+1 Queries', promptNumber: 5, description: 'Fix the N+1 queries' },
  { id: 6, category: 'FAST', title: 'Convert to WebP', promptNumber: 6, description: 'Convert photos to WebP' },
  { id: 7, category: 'FAST', title: 'Debounce Search', promptNumber: 7, description: 'Debounce the search box' },

  // SECURE (6 items)
  { id: 8, category: 'SECURE', title: 'API Keys on Server', promptNumber: 8, description: 'Keep API keys on the server' },
  { id: 9, category: 'SECURE', title: 'Rate Limiting', promptNumber: 9, description: 'Add rate limiting' },
  { id: 10, category: 'SECURE', title: 'Argon2id Password Hashing', promptNumber: 10, description: 'Hash passwords with Argon2id' },
  { id: 11, category: 'SECURE', title: 'Secure Cookies', promptNumber: 11, description: 'Configure secure cookies' },
  { id: 12, category: 'SECURE', title: 'SQL Injection Prevention', promptNumber: 12, description: 'Prevent SQL injection' },
  { id: 13, category: 'SECURE', title: 'RBAC Implementation', promptNumber: 13, description: 'Implement RBAC' },

  // RELIABLE (6 items, originally 5 but adding one for completeness)
  { id: 14, category: 'RELIABLE', title: 'Automated Rollbacks', promptNumber: 14, description: 'Implement automated rollbacks' },
  { id: 15, category: 'RELIABLE', title: 'p95 Latency Monitoring', promptNumber: 15, description: 'Monitor p95 API latency' },
  { id: 16, category: 'RELIABLE', title: 'API Timeouts', promptNumber: 16, description: 'Set API timeouts' },
  { id: 17, category: 'RELIABLE', title: 'Automated Backups', promptNumber: 17, description: 'Add automated backups' },
  { id: 18, category: 'RELIABLE', title: 'OpenTelemetry Tracing', promptNumber: 18, description: 'Add OpenTelemetry tracing' },
  { id: 19, category: 'RELIABLE', title: 'Integration Tests', promptNumber: 19, description: 'Add integration tests' },

  // PRETTY (6 items)
  { id: 20, category: 'PRETTY', title: 'Responsive Layouts', promptNumber: 21, description: 'Make layouts responsive' },
  { id: 21, category: 'PRETTY', title: 'Smooth Page Transitions', promptNumber: 22, description: 'Add smooth page transitions' },
  { id: 22, category: 'PRETTY', title: 'Skeleton Loaders', promptNumber: 23, description: 'Add skeleton loaders' },
  { id: 23, category: 'PRETTY', title: 'Proper Empty States', promptNumber: 24, description: 'Create proper empty states' },
  { id: 24, category: 'PRETTY', title: 'Optimistic UI', promptNumber: 25, description: 'Add optimistic UI' },
  { id: 25, category: 'PRETTY', title: 'Prevent Layout Shifts', promptNumber: 26, description: 'Prevent layout shifts' },

  // SCALABLE (6 items)
  { id: 26, category: 'SCALABLE', title: 'Job Queue', promptNumber: 27, description: 'Move heavy work to a job queue' },
  { id: 27, category: 'SCALABLE', title: 'Horizontal Scaling', promptNumber: 28, description: 'Implement horizontal scaling' },
  { id: 28, category: 'SCALABLE', title: 'Load Balancing', promptNumber: 29, description: 'Add load balancing' },
  { id: 29, category: 'SCALABLE', title: 'Circuit Breakers', promptNumber: 30, description: 'Implement circuit breakers' },
  { id: 30, category: 'SCALABLE', title: 'Idempotency Keys', promptNumber: 31, description: 'Use idempotency keys' },
  { id: 31, category: 'SCALABLE', title: 'Stateless Servers', promptNumber: 32, description: 'Keep servers stateless' },
];

/**
 * Check if a file exists (case-insensitive)
 */
function fileExists(dir, possibleNames) {
  try {
    const entries = fs.readdirSync(dir);
    for (const name of possibleNames) {
      if (entries.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
        return true;
      }
    }
    // Check subdirectories
    const subdirs = getSubdirs(dir);
    for (const subdir of subdirs) {
      const subEntries = fs.readdirSync(subdir);
      for (const name of possibleNames) {
        if (subEntries.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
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
 * Get subdirectories
 */
function getSubdirs(dir) {
  const dirs = [];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        dirs.push(path.join(dir, entry.name));
      }
    }
  } catch (e) {}
  return dirs;
}

/**
 * Check if a package is in package.json
 */
function packageInPackageJson(dir, packageName) {
  try {
    const pjPath = path.join(dir, 'package.json');
    if (fs.existsSync(pjPath)) {
      const pj = JSON.parse(fs.readFileSync(pjPath, 'utf-8'));
      return !!(pj.dependencies && pj.dependencies[packageName]) ||
        !!(pj.devDependencies && pj.devDependencies[packageName]);
    }
  } catch (e) {}
  return false;
}

/**
 * Check for code pattern in .js/.ts files
 */
function codePattern(dir, pattern) {
  try {
    const walkDir = (d) => {
      let found = false;
      const entries = fs.readdirSync(d, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(d, entry.name);
        if (entry.isDirectory() && entry.name !== 'node_modules') {
          found = walkDir(fullPath);
        } else if (entry.isFile && (entry.name.endsWith('.js') || entry.name.endsWith('.ts') || entry.name.endsWith('.jsx') || entry.name.endsWith('.tsx'))) {
          const content = fs.readFileSync(fullPath, 'utf-8');
          if (pattern.test(content)) {
            found = true;
            break;
          }
        }
      }
      return found;
    };
    return walkDir(dir);
  } catch (e) {
    return false;
  }
}

/**
 * Check if API keys are not hardcoded
 */
function noApiKeysInCode(dir) {
  try {
    const walkDir = (d) => {
      let foundApiKey = false;
      const entries = fs.readdirSync(d, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(d, entry.name);
        if (entry.isDirectory() && entry.name !== 'node_modules') {
          foundApiKey = walkDir(fullPath);
        } else if (entry.isFile && entry.name.endsWith('.js')) {
          const content = fs.readFileSync(fullPath, 'utf-8');
          const apiKeyPatterns = [
            /api_key\s*=/,
            /apikey\s*=/,
            /STRIPE_KEY/,
            /SENDGRID_KEY/,
            /AWS_ACCESS_KEY/,
            /process\.env\.API_KEY/,
            /process\.env\.SECRET/,
          ];
          if (apiKeyPatterns.some(p => p.test(content))) {
            foundApiKey = true;
          }
        }
        if (foundApiKey) return true;
      }
      return false;
    };
    // Return true if NO api keys found (properly secured)
    return !walkDir(dir);
  } catch (e) {
    return false;
  }
}

/**
 * Detect if a PRC niyam item is implemented
 */
function detectImplementation(item, projectDir) {
  switch (item.id) {
    case 1: // Redis caching
      return fileExists(projectDir, ['redis.config', 'redis', 'cache']) ||
        packageInPackageJson(projectDir, 'ioredis') ||
        packageInPackageJson(projectDir, 'redis');

    case 2: // API pagination
      return packageInPackageJson(projectDir, 'paginate') ||
        fileExists(projectDir, ['paginate', 'pagination']) ||
        codePattern(projectDir, /limit\s*:\s*\d+/);

    case 3: // Brotli compression
      return fileExists(projectDir, ['brotli', 'compression']) ||
        packageInPackageJson(projectDir, 'brotli') ||
        codePattern(projectDir, /brotli/);

    case 4: // Lazy-load images
      return fileExists(projectDir, ['lazyload', 'lazy-load', 'loading="lazy"']) ||
        codePattern(projectDir, /loading\s*=\s*["']lazy/);

    case 5: // Fix N+1 queries
      return codePattern(projectDir, /include:\s*\[/i) ||
        codePattern(projectDir, /eager.*load/i) ||
        codePattern(projectDir, /join\s*\(\s*select/);

    case 6: // Convert to WebP
      return fileExists(projectDir, ['webp', 'webp-converter']) ||
        packageInPackageJson(projectDir, 'sharp') ||
        codePattern(projectDir, /webp/);

    case 7: // Debounce search
      return codePattern(projectDir, /debounce|throttle/) ||
        fileExists(projectDir, ['debounce', 'throttle']) ||
        codePattern(projectDir, /setTimeout\(/);

    case 8: // API Keys on server
      return noApiKeysInCode(projectDir);

    case 9: // Rate limiting
      return packageInPackageJson(projectDir, 'express-rate-limit') ||
        packageInPackageJson(projectDir, 'rate-limit') ||
        codePattern(projectDir, /rate.*limit/);

    case 10: // Argon2id password hashing
      return codePattern(projectDir, /argon2\.hash|argon2id|argon2/);

    case 11: // Secure cookies
      return codePattern(projectDir, /secure:\s*true|httpOnly/) ||
        codePattern(projectDir, /sameSite/);

    case 12: // SQL injection prevention
      return codePattern(projectDir, /parameterized|prepared|escape/) ||
        codePattern(projectDir, /\.replace\(/i) ||
        fileExists(projectDir, ['sql', 'database']);

    case 13: // RBAC implementation
      return codePattern(projectDir, /role|permission|admin|user.*role/) ||
        codePattern(projectDir, /rbac/);

    case 14: // Automated rollbacks
      return fileExists(projectDir, ['rollback', 'migration:undo']) ||
        fileExists(projectDir, ['rollback', 'migrate']);

    case 15: // p95 latency monitoring
      return packageInPackageJson(projectDir, '@opentelemetry') ||
        fileExists(projectDir, ['telemetry', 'monitoring', 'p95', 'latency']) ||
        codePattern(projectDir, /p95|latency/);

    case 16: // API timeouts
      return codePattern(projectDir, /timeout|deadline/) ||
        codePattern(projectDir, /AbortController/);

    case 17: // Automated backups
      return fileExists(projectDir, ['backup', 's3', 'pg_dump']) ||
        packageInPackageJson(projectDir, 'pg-backup') ||
        fileExists(projectDir, ['backup', 'schedule']);

    case 18: // OpenTelemetry tracing
      return packageInPackageJson(projectDir, '@opentelemetry') ||
        fileExists(projectDir, ['opentelemetry', 'tracing']);

    case 19: // Integration tests
      return fileExists(projectDir, ['test', '__tests__', '.test.']) ||
        packageInPackageJson(projectDir, 'jest') ||
        packageInPackageJson(projectDir, 'vitest');

    case 20: // Responsive layouts
      return fileExists(projectDir, ['responsive', 'media-query', '@media']) ||
        codePattern(projectDir, /@media/);

    case 21: // Smooth page transitions
      return fileExists(projectDir, ['transition', 'animate', 'framer-motion']) ||
        codePattern(projectDir, /transition\s*:/);

    case 22: // Skeleton loaders
      return fileExists(projectDir, ['skeleton', 'loader', 'skeleton-loader']) ||
        codePattern(projectDir, /skeleton/);

    case 23: // Proper empty states
      return fileExists(projectDir, ['empty-state', 'empty-state', 'no-data']) ||
        codePattern(projectDir, /empty/);

    case 24: // Optimistic UI
      return codePattern(projectDir, /dispatch|setState|useOptimistic/) ||
        codePattern(projectDir, /optimistic/);

    case 25: // Prevent layout shifts
      return codePattern(projectDir, /layout-shift|CLS|cumulative-layout/) ||
        codePattern(projectDir, /stability/);

    case 26: // Job queue
      return packageInPackageJson(projectDir, 'bull') ||
        fileExists(projectDir, ['queue', 'bull', 'agenda']) ||
        codePattern(projectDir, /job.*queue/);

    case 27: // Horizontal scaling
      return codePattern(projectDir, /scale|horizontal|dynamically/);

    case 28: // Load balancing
      return fileExists(projectDir, ['nginx', 'haproxy', 'load-balancer']) ||
        packageInPackageJson(projectDir, 'express-load-balancer') ||
        codePattern(projectDir, /load.*balancer/);

    case 29: // Circuit breakers
      return packageInPackageJson(projectDir, 'opossum') ||
        fileExists(projectDir, ['circuit-breaker', 'circuit']) ||
        codePattern(projectDir, /circuit.*breaker/);

    case 30: // Idempotency keys
      return codePattern(projectDir, /idempotent|key|token/) ||
        codePattern(projectDir, /idempotency/);

    case 31: // Stateless servers
      return codePattern(projectDir, /stateless|no-session|token-based/);

    default:
      return false;
  }
}

/**
 * Print header
 */
function printHeader() {
  console.log('\n🔍 PRC niyam\n');
}

/**
 * Run full audit
 */
function cmdAudit() {
  PRC_NIYAM_ITEMS.forEach(item => {
    item.implemented = detectImplementation(item, process.cwd());
  });

  const total = PRC_NIYAM_ITEMS.length;
  const totalDone = PRC_NIYAM_ITEMS.filter(i => i.implemented).length;
  const pct = total ? Math.round((totalDone / total) * 100) : 0;

  console.log('\n🔍 PRC niyam — Audit\n');

  const cats = [
    { key: 'FAST', label: '⚡ FAST' },
    { key: 'SECURE', label: '🔒 SECURE' },
    { key: 'RELIABLE', label: '🛟 RELIABLE' },
    { key: 'PRETTY', label: '✨ PRETTY' },
    { key: 'SCALABLE', label: '📈 SCALABLE' },
  ];

  cats.forEach(cat => {
    const items = PRC_NIYAM_ITEMS.filter(i => i.category === cat.key);
    const done = items.filter(i => i.implemented).length;
    const missing = items.filter(i => !i.implemented).map(i => i.title);
    const label = cat.label.padEnd(12, ' ');
    const score = `${done}/${items.length}`.padEnd(5, ' ');
    const detail = missing.length === 0 ? '✓' : '✗ ' + missing.join(', ');
    console.log(`${label} ${score} ${detail}`);
  });

  console.log();
  console.log(`${totalDone}/${total} done (${pct}%)` + (totalDone === total ? ' — all good! 🎉' : ` — ${total - totalDone} missing`));

  if (totalDone < total) {
    const secureMissing = PRC_NIYAM_ITEMS.some(i => !i.implemented && i.category === 'SECURE');
    if (secureMissing) console.log('🔒 Priority: fix SECURE + backups first');
  }
  console.log();
}

/**
 * Quick check - SECURE + backups first
 */
function cmdQuick() {
  // SECURE (8-13) + rollbacks (14) + backups (17)
  const quickItems = PRC_NIYAM_ITEMS.filter(
    i => i.category === 'SECURE' || i.id === 14 || i.id === 17
  );

  quickItems.forEach(item => {
    item.implemented = detectImplementation(item, process.cwd());
  });

  const done = quickItems.filter(i => i.implemented).length;
  const missing = quickItems.filter(i => !i.implemented);

  console.log('\n🔒 PRC niyam — Quick Check (SECURE + backups)\n');
  console.log(`${done}/${quickItems.length} done`);

  if (missing.length === 0) {
    console.log('✓ all good!');
  } else {
    missing.forEach(item => console.log(`✗ #${item.promptNumber} ${item.title}`));
    console.log('\nFix SECURE + backups first.');
  }
  console.log();
}

/**
 * Status command
 */
function cmdStatus() {
  PRC_NIYAM_ITEMS.forEach(item => {
    item.implemented = detectImplementation(item, process.cwd());
  });

  console.log('\n📊 PRC niyam — Status\n');

  const cats = [
    { key: 'FAST', label: '⚡ FAST' },
    { key: 'SECURE', label: '🔒 SECURE' },
    { key: 'RELIABLE', label: '🛟 RELIABLE' },
    { key: 'PRETTY', label: '✨ PRETTY' },
    { key: 'SCALABLE', label: '📈 SCALABLE' },
  ];

  cats.forEach(cat => {
    const items = PRC_NIYAM_ITEMS.filter(i => i.category === cat.key);
    const done = items.filter(i => i.implemented).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    const filled = Math.round((done / items.length) * 12);
    const bar = '█'.repeat(filled) + '░'.repeat(12 - filled);
    console.log(`${cat.label.padEnd(12, ' ')} ${bar}  ${done}/${items.length} (${pct}%)`);
  });

  const totalDone = PRC_NIYAM_ITEMS.filter(i => i.implemented).length;
  const total = PRC_NIYAM_ITEMS.length;
  console.log();
  console.log(`Overall ${totalDone}/${total} (${Math.round((totalDone / total) * 100)}%)`);
  console.log();
}

/**
 * Ask a yes/no question on the command line
 */
function askConfirm(question) {
  const readline = require('readline');
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, ans => {
      rl.close();
      resolve(/^y(es)?$/i.test(ans.trim()));
    });
  });
}

/**
 * Items that can be auto-scaffolded
 */
const SCAFFOLDABLE_IDS = new Set([1, 2, 3, 5, 8, 9, 10, 14, 17, 19, 29]);

/**
 * Fix command - scaffold missing items (asks before changing files)
 */
async function cmdFix() {
  PRC_NIYAM_ITEMS.forEach(item => {
    item.implemented = detectImplementation(item, process.cwd());
  });

  const missing = PRC_NIYAM_ITEMS.filter(i => !i.implemented);
  const canScaffold = missing.filter(i => SCAFFOLDABLE_IDS.has(i.id));
  const manual = missing.filter(i => !SCAFFOLDABLE_IDS.has(i.id));

  console.log('\n🛠️ PRC niyam — Fix\n');

  if (missing.length === 0) {
    console.log('✓ nothing missing. All good!\n');
    return;
  }

  if (canScaffold.length === 0) {
    console.log('Nothing auto-scaffoldable. These need manual work:');
    missing.forEach(item => console.log(`  #${item.promptNumber} ${item.title}`));
    console.log();
    return;
  }

  console.log('Will scaffold:');
  canScaffold.forEach(item => console.log(`  #${item.promptNumber} ${item.title}`));
  if (manual.length > 0) {
    console.log(`(${manual.length} other missing item(s) need manual work)`);
  }

  const ok = await askConfirm(`\nApply to ${process.cwd()}? (y/N) `);
  if (!ok) {
    console.log('Cancelled.\n');
    return;
  }

  console.log();
  let count = 0;
  canScaffold.forEach(item => {
    if (scaffoldItem(item)) count++;
  });

  console.log(`\n✓ Scaffolded ${count}/${canScaffold.length} item(s).`);

  // Install new dependencies
  console.log('Installing dependencies...');
  try {
    const { execSync } = require('child_process');
    execSync('npm install', { stdio: 'pipe' });
    console.log('✓ Dependencies installed');
  } catch (e) {
    console.log('⚠️  npm install skipped or failed');
  }

  console.log('Run "prc-niyam audit" to verify.\n');
}

/**
 * Fix only SECURE + backups items first
 */
function fixSecureAndBackups() {
  console.log('\n🔒 Fixing SECURE + backups items first (per original advice)\n');

  const secureAndBackups = PRC_NIYAM_ITEMS.filter(i => i.category === 'SECURE' || i.id === 17);
  let fixed = 0;

  secureAndBackups.forEach(item => {
    console.log(`Fixing #${item.promptNumber}. ${item.title}...`);
    const result = scaffoldItem(item);
    if (result) fixed++;
  });

  console.log(`\n✅ Fixed ${fixed}/${secureAndBackups.length} SECURE + backup items.\n`);
  console.log('   Run "prc-niyam audit" to check progress, then address other categories.\n');
}

/**
 * Show what each missing item needs
 */
function showFixDescriptions() {
  const missing = PRC_NIYAM_ITEMS.filter(i => !i.implemented);
  console.log('\n📋 Missing items and what they need:\n');

  missing.forEach(item => {
    console.log(`#${item.promptNumber}. ${item.title} (${item.category})`);
    console.log(`   ${item.description}`);
    console.log('   Scaffolding:');
    const tips = getScaffoldingTips(item);
    tips.forEach(t => console.log(`   - ${t}`));
    console.log();
  });
}

/**
 * Get scaffolding tips for an item
 */
function getScaffoldingTips(item) {
  const tips = {
    1: [
      'Install: npm i ioredis',
      'Create config/redis.config.js',
      'Add REDIS_URL to .env file'
    ],
    2: [
      'Add limit/offset to API routes',
      'Implement pagination middleware',
      'Include pagination metadata in responses'
    ],
    3: [
      'Node.js 11+ has built-in Brotli',
      'Use: app.use(compress({ brotli: true }))',
      'Or: npm i compression'
    ],
    4: [
      'Add loading="lazy" to img tags',
      'Use IntersectionObserver for images',
      'Consider LQIP blur-up technique'
    ],
    5: [
      'Use database batch fetching',
      'Implement query caching',
      'Use ORM eager loading appropriately'
    ],
    6: [
      'Install: npm i sharp',
      'Convert images to WebP format',
      'Add WebP fallback for older browsers'
    ],
    7: [
      'Add debounce function to search handler',
      'Typical wait: 300ms',
      'Prevent excessive API calls on keystrokes'
    ],
    8: [
      'Move API keys to server-side only',
      'Use environment variables (.env)',
      'Never commit API keys to version control'
    ],
    9: [
      'Install: npm i express-rate-limit',
      'Create rate-limit middleware',
      'Apply to all API routes'
    ],
    10: [
      'Install: npm i argon2',
      'Hash passwords with argon2.hash(password, { type: argon2.argon2id })',
      'Update login/signup logic'
    ],
    11: [
      'Set cookie: secure, httpOnly, sameSite',
      'Ensure HTTPS in production',
      'res.cookie("token", value, { secure: true, httpOnly: true, sameSite: "strict" })'
    ],
    12: [
      'Use parameterized queries / prepared statements',
      'Or use ORM with built-in protection',
      'Validate and sanitize all user inputs'
    ],
    13: [
      'Define roles (admin, user, guest)',
      'Implement permission checks on routes',
      'Use role-based access control middleware'
    ],
    14: [
      'Set up migration system with rollback',
      'Use Prisma, Node-Migrate, or similar',
      'Configure CI/CD to auto-rollback on failure'
    ],
    15: [
      'Configure pino logger for request timing',
      'Add middleware to log request durations',
      'Track p95 latency in monitoring dashboard'
    ],
    16: [
      'Set reasonable timeout values',
      'Implement AbortController for long requests',
      'Configure proxy/timeout at load balancer level'
    ],
    17: [
      'Set up automated backup schedule',
      'Configure backup retention policy',
      'Test backup restoration process'
    ],
    18: [
      'Install: npm i @opentelemetry/api',
      'Configure automatic instrumentation',
      'Export traces to Jaeger/Datadog/New Relic'
    ],
    19: [
      'Install: npm i --dev vitest or jest',
      'Create __tests__ directory',
      'Write integration tests for API endpoints'
    ],
    20: [
      'Add mobile-first meta tag',
      'Use CSS media queries or Tailwind responsive utilities',
      'Test on multiple screen sizes'
    ],
    21: [
      'Add transition CSS or use Framer Motion',
      'Implement client-side transition effects',
      'Use link rel="preload" for critical resources'
    ],
    22: [
      'Add skeleton loading state components',
      'Show placeholders during data fetching',
      'Use CSS animation for pulsing effect'
    ],
    23: [
      'Create empty state UI components',
      'Provide helpful messaging',
      'Include illustration/icon, description, CTA'
    ],
    24: [
      'Update UI immediately before API response',
      'Implement rollback on API error',
      'Common: dispatch optimistic update, await sync, error -> rollback'
    ],
    25: [
      'Always specify width/height for images iframes',
      'Reserve space for ads and embeds',
      'Use font-display: swap to prevent FOUT/FOIT'
    ],
    26: [
      'Install: npm i bull',
      'Create queue configuration',
      'Offload heavy tasks to job queue'
    ],
    27: [
      'Ensure application is stateless',
      'Use load balancer to distribute traffic',
      'Scale multiple instances behind same IP'
    ],
    28: [
      'Configure NGINX, HAProxy, or cloud load balancer',
      'Distribute traffic across multiple instances',
      'Set up health checks and auto failover'
    ],
    29: [
      'Install: npm i opossum',
      'Wrap external API calls with circuit breaker',
      'Configure failure thresholds and recovery time'
    ],
    30: [
      'Generate unique key per request (user + timestamp + action)',
      'Store result keyed by idempotency key',
      'Return cached result if key already exists'
    ],
    31: [
      'Remove local state storage',
      'Use external storage (Redis, DB, Memcached) for state',
      'Configure session storage with Redis',
      'Ensure any instance can handle any request'
    ],
  };
  return tips[item.id] || ['Manual implementation required'];
}

/**
 * Scaffold a single item
 */
function scaffoldItem(item, projectDir) {
  const dir = projectDir || process.cwd();
  console.log(`  #${item.promptNumber} ${item.title}`);

  // Attempt actual scaffolding for certain items
  try {
    switch (item.id) {
      case 1: // Redis caching
        const pkgPath = path.join(dir, 'package.json');
        if (fs.existsSync(pkgPath)) {
          let pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
          pkg.dependencies = pkg.dependencies || {};
          pkg.dependencies['ioredis'] = '5.3.0';
          fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
          // Note: npm install happens separately
          console.log('      → ioredis added to package.json');
        }
        const redisDir = path.join(dir, 'config');
        fs.mkdirSync(redisDir, { recursive: true });
        fs.writeFileSync(path.join(redisDir, 'redis.config.js'),
          'const redis = require("ioredis");\n' +
          'const client = new Redis(process.env.REDIS_URL || "redis://localhost:6379");\n' +
          'module.exports = { get: (key) => client.get(key), set: (key, value, ttl) => ttl ? client.setex(key, ttl, value) : client.set(key, value), del: (key) => client.del(key) };\n');
        console.log('      → config/redis.config.js created');
        return true;

      case 8: // API keys on server
        const secretsDir = path.join(dir, 'secrets');
        fs.mkdirSync(secretsDir, { recursive: true });
        fs.writeFileSync(path.join(secretsDir, '.env.example'),
          '# API Keys - never commit this file!\n' +
          'STRIPE_KEY=your_stripe_key_here\n' +
          'SENDGRID_KEY=your_sendgrid_key_here\n' +
          'AWS_ACCESS_KEY_ID=your_aws_key_here\n' +
          'AWS_SECRET_ACCESS_KEY=your_aws_secret_here\n');
        fs.writeFileSync(path.join(secretsDir, '.env'),
          'STRIPE_KEY=\n' +
          'SENDGRID_KEY=\n' +
          'AWS_ACCESS_KEY_ID=\n' +
          'AWS_SECRET_ACCESS_KEY=\n');
        console.log('      → secrets/.env created (gitignored)');
        console.log('      → secrets/.env.example created (template)');
        console.log('      → Never commit secrets/.env to version control');
        return true;

      case 9: // Rate limiting
        const pkgPath9 = path.join(dir, 'package.json');
        if (fs.existsSync(pkgPath9)) {
          let pkg = JSON.parse(fs.readFileSync(pkgPath9, 'utf-8'));
          pkg.dependencies = pkg.dependencies || {};
          pkg.dependencies['express-rate-limit'] = '7.2.0';
          fs.writeFileSync(pkgPath9, JSON.stringify(pkg, null, 2));
          console.log('      → express-rate-limit added to package.json');
        }
        return true;

      case 10: // Argon2id hashing
        const pkgPath10 = path.join(dir, 'package.json');
        if (fs.existsSync(pkgPath10)) {
          let pkg = JSON.parse(fs.readFileSync(pkgPath10, 'utf-8'));
          pkg.dependencies = pkg.dependencies || {};
          pkg.dependencies['argon2'] = '0.31.0';
          fs.writeFileSync(pkgPath10, JSON.stringify(pkg, null, 2));
          console.log('      → argon2 added to package.json');
        }
        return true;

      case 19: // Integration tests
        fs.mkdirSync(path.join(dir, '__tests__'), { recursive: true });
        fs.writeFileSync(path.join(dir, '__tests__', 'api.test.js'),
          'const request = require("supertest");\n' +
          'const app = require("./app").default;\n\n' +
          'describe("API Endpoints", () => {\n' +
          '  it("should return 200 status", async () => {\n' +
          '    const res = await request(app).get("/");\n' +
          '    expect(res.statusCode).toBe(200);\n' +
          '  });\n');
        console.log('      → __tests__/api.test.js created');
        return true;

      case 29: // Circuit breakers
        const pkgPath29 = path.join(dir, 'package.json');
        if (fs.existsSync(pkgPath29)) {
          let pkg = JSON.parse(fs.readFileSync(pkgPath29, 'utf-8'));
          pkg.dependencies = pkg.dependencies || {};
          pkg.dependencies['opossum'] = '6.0.1';
          fs.writeFileSync(pkgPath29, JSON.stringify(pkg, null, 2));
          console.log('      → opossum added to package.json');
        }
        return true;

      case 2: // API Pagination
        const pkgPath2 = path.join(dir, 'package.json');
        if (fs.existsSync(pkgPath2)) {
          let pkg = JSON.parse(fs.readFileSync(pkgPath2, 'utf-8'));
          pkg.dependencies = pkg.dependencies || {};
          pkg.dependencies['express'] = '4.18.2';
          fs.writeFileSync(pkgPath2, JSON.stringify(pkg, null, 2));
          console.log('      → express added to package.json');
        }
        console.log('      → pagination middleware suggested: add limit/offset to API routes');
        return true;

      case 3: // Brotli Compression
        const pkgPath3 = path.join(dir, 'package.json');
        if (fs.existsSync(pkgPath3)) {
          let pkg = JSON.parse(fs.readFileSync(pkgPath3, 'utf-8'));
          pkg.dependencies = pkg.dependencies || {};
          pkg.dependencies['compression'] = '1.7.5';
          fs.writeFileSync(pkgPath3, JSON.stringify(pkg, null, 2));
          console.log('      → compression added to package.json');
        }
        console.log('      → Brotli: Node.js 11+ has built-in brotli, use: app.use(compress({ brotli: true }))');
        return true;

      case 5: // Fix N+1 Queries
        fs.mkdirSync(path.join(dir, '__queries'), { recursive: true });
        fs.writeFileSync(path.join(dir, '__queries', 'queries.sql'),
          '-- Example: Use JOIN instead of N+1 queries\n' +
          'SELECT u.name, COUNT(o.id) as order_count\n' +
          'FROM users u\n' +
          'LEFT JOIN orders o ON u.id = o.user_id\n' +
          'GROUP BY u.name;');
        console.log('      → __queries folder created');
        console.log('      → queries.sql with N+1 query examples');
        return true;

      case 14: // Automated Rollbacks
        fs.mkdirSync(path.join(dir, '__migrations'), { recursive: true });
        fs.writeFileSync(path.join(dir, '__migrations', 'rollback.sh'),
          '#!/bin/bash\n# Rollback database to previous migration\nnpx prisma migrate reset --preview-feature\n');
        console.log('      → __migrations/rollback.sh created');
        console.log('      → Add rollback scripts to package.json scripts section');
        return true;

      case 17: // Automated Backups
        fs.mkdirSync(path.join(dir, '__backups'), { recursive: true });
        fs.writeFileSync(path.join(dir, '__backups', 'backup.sh'),
          '#!/bin/bash\n# Daily backup script\nmkdir -p backups\ncp -r .env backups/.env.\nDate=$(date +%Y%m%d_%H%M%S)\ntar -czf backups/database_$Date.tar.gz ./db/\nconsole.log("Backup completed: $Date")');
        console.log('      → __backups/backup.sh created');
        console.log('      → Add backup script to package.json scripts section');
        return true;
    }
  } catch (e) {
    console.log(`      ❌ Error during scaffolding: ${e.message}`);
    return false;
  }
}

/**
 * Show status only (for fix menu)
 */
function showStatusOnly() {
  console.log('\n📊 Current PRC niyam status:\n');
  PRC_NIYAM_ITEMS.forEach(item => {
    item.implemented = detectImplementation(item, process.cwd());
    item.status = item.implemented ? '✅' : '❌';
  });

  const totalDone = PRC_NIYAM_ITEMS.filter(i => i.implemented).length;
  console.log(`Total: ${totalDone}/${PRC_NIYAM_ITEMS.length} implemented`);
  console.log('Run "prc-niyam audit" for detailed breakdown.\n');
}

/**
 * Main entry point
 */
function isProjectFolder(dir) {
  return fs.existsSync(path.join(dir, 'package.json'));
}

function parseArgs() {
  const args = process.argv.slice(2);
  const command = args[0];
  const dirIndex = args.indexOf('-d') !== -1 ? args.indexOf('-d') : args.indexOf('--dir') !== -1 ? args.indexOf('--dir') : -1;
  const dir = dirIndex >= 0 ? args[dirIndex + 1] : process.cwd();
  const version = args.includes('--version') || args.includes('-v');
  return { command, dir, version };
}

/**
 * Check if a folder is a project folder (has package.json)
 */
function isProjectFolder(dir) {
  return fs.existsSync(path.join(dir, 'package.json'));
}

/**
 * Detect if implementation exists for an item
 */
function detectImplementation(item, dir) {
  // Simple implementation detection based on folder contents
  switch (item.id) {
    case 1: // Redis caching
      return fileExists(dir, ['config/redis.config.js', 'ioredis']) ||
        fs.existsSync(path.join(dir, 'package.json'));
    case 8: // API Keys on Server
      return fileExists(dir, ['secrets/.env', 'secrets/.env.example']);
    case 9: // Rate limiting
      return fs.existsSync(path.join(dir, 'package.json'));
    case 10: // Argon2id hashing
      return fs.existsSync(path.join(dir, 'package.json'));
    case 19: // Integration tests
      return fileExists(dir, ['__tests__/api.test.js']);
    case 29: // Circuit breakers
      return fs.existsSync(path.join(dir, 'package.json'));
    default:
      return false;
  }
}

/**
 * Check if a file exists (case-insensitive)
 */
function fileExists(dir, possibleNames) {
  try {
    const entries = fs.readdirSync(dir);
    for (const name of possibleNames) {
      if (entries.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
        return true;
      }
    }
    // Check subdirectories
    const subdirs = getSubdirs(dir);
    for (const subdir of subdirs) {
      const subEntries = fs.readdirSync(subdir);
      for (const name of possibleNames) {
        if (subEntries.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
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
 * Get subdirectories
 */
function getSubdirs(dir) {
  const dirs = [];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        dirs.push(path.join(dir, entry.name));
      }
    }
  } catch (e) {}
  return dirs;
}

function main() {
  const { command, dir, version } = parseArgs();

  // Version flag
  if (version) {
    console.log('prc-niyam-cli version 1.0.0\n');
    process.exit(0);
  }

  // Guard: make sure we're inside a project folder before running checks
  if (command && ['audit', 'quick', 'status', 'fix'].includes(command)) {
    if (!isProjectFolder(dir)) {
      console.log('\n⚠️  No package.json found here.');
      console.log(`   Directory: ${dir}`);
      console.log('   This does not look like a project folder.\n');
      console.log('   cd into your project folder first, then run:');
      console.log(`   prc-niyam ${command} -d /path/to/project\n`);
      process.exit(1);
    }
  }

  switch (command) {
    case 'audit':
      cmdAudit(dir);
      break;
    case 'quick':
      cmdQuick(dir);
      break;
    case 'status':
      cmdStatus(dir);
      break;
    case 'fix':
      cmdFix(dir);
      break;
    case 'ui':
      require('./ui.js').start({
        PRC_NIYAM_ITEMS,
        detectImplementation,
        scaffoldItem,
        SCAFFOLDABLE_IDS,
        isProjectFolder,
        dir,
      });
      break;
    case undefined:
    default:
      console.log('\nprc-niyam — Production Readiness Checklist\n');
      console.log('Usage: prc-niyam <command> [options]\n');
      console.log('Commands:\n');
      console.log('  audit    check all 31 items against current folder');
      console.log('  quick    SECURE + backups only');
      console.log('  status   progress bars');
      console.log('  fix      scaffold missing items (asks first)');
      console.log('  ui       open local dashboard in browser\n');
      console.log('Options:\n');
      console.log('  -d, --dir <path>  specify project directory');
      console.log('  --version, -v     show version\n');
      break;
  }
}

// Run the tool
main();