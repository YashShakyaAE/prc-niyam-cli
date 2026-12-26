"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusCommand = StatusCommand;
const checklist_1 = require("../checklist");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * Status command - shows current PRC niyam compliance status
 */
function StatusCommand() {
    const projectDir = process.cwd();
    console.log(`\n📊 PRC niyam Status\n`);
    console.log(`Project directory: ${projectDir}\n`);
    // Run detection
    checklist_1.PRC_NIYAM_ITEMS.forEach(item => {
        item.implemented = detectImplementation(projectDir, item);
        item.status = item.implemented ? '✅' : '❌';
    });
    // Calculate stats by category
    const stats = {
        FAST: { done: 0, total: 0 },
        SECURE: { done: 0, total: 0 },
        RELIABLE: { done: 0, total: 0 },
        PRETTY: { done: 0, total: 0 },
        SCALABLE: { done: 0, total: 0 },
    };
    checklist_1.PRC_NIYAM_ITEMS.forEach(item => {
        stats[item.category].total++;
        if (item.implemented)
            stats[item.category].done++;
    });
    // Print bar chart style summary
    console.log('PRC niyam Compliance by Category');
    console.log('  ' + '─'.repeat(50));
    const categoryLabels = {
        FAST: '⚡ FAST',
        SECURE: '🔒 SECURE',
        RELIABLE: '🛟 RELIABLE',
        PRETTY: '✨ PRETTY',
        SCALABLE: '📈 SCALABLE',
    };
    Object.entries(stats).forEach(([category, s]) => {
        const percentage = s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;
        const barLength = 20;
        const filledLength = Math.round((s.done / s.total) * barLength);
        const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
        console.log(`  ${categoryLabels[category]} |${bar}| ${s.done}/${s.total} (${percentage}%)`);
    });
    console.log();
    const totalDone = checklist_1.PRC_NIYAM_ITEMS.filter(i => i.implemented).length;
    const totalPercentage = Math.round((totalDone / checklist_1.PRC_NIYAM_ITEMS.length) * 100);
    console.log(`  Overall: ${totalDone}/${checklist_1.PRC_NIYAM_ITEMS.length} (${totalPercentage}%)`);
    console.log();
    // Show detailed item status
    console.log('Item Details:');
    console.log('  ' + '─'.repeat(50));
    checklist_1.PRC_NIYAM_ITEMS.forEach(item => {
        console.log(`  ${item.status} #${item.promptNumber}. ${item.title} - ${item.description}`);
    });
    console.log();
    // Recommendations
    const missing = checklist_1.PRC_NIYAM_ITEMS.filter(i => !i.implemented);
    if (missing.length > 0) {
        console.log(`💡 ${missing.length} items to address:`);
        // Group by category
        const byCategory = {
            FAST: [],
            SECURE: [],
            RELIABLE: [],
            PRETTY: [],
            SCALABLE: [],
        };
        missing.forEach(item => {
            byCategory[item.category].push(item);
        });
        if (byCategory.SECURE.length > 0) {
            console.log('   🔒 SECURE (highest priority):');
            byCategory.SECURE.forEach(item => {
                console.log(`     - #${item.promptNumber}. ${item.title}`);
            });
        }
        if (byCategory.FAST.length > 0) {
            console.log('   ⚡ FAST:');
            byCategory.FAST.forEach(item => {
                console.log(`     - #${item.promptNumber}. ${item.title}`);
            });
        }
        console.log();
    }
    else {
        console.log('🎉 Congratulations! Your project follows all PRC niyam rules!');
        console.log();
    }
}
/**
 * Detect implementation for status check
 */
function detectImplementation(projectDir, item) {
    const checkers = {
        // ⚡ FAST checks
        1: (proj) => CheckFileExists(proj, ['redis.config', 'redis', 'cache']),
        2: (proj) => CheckPackageInPackageJson(proj, 'paginate') || CheckFileExists(proj, ['paginate', 'pagination']),
        3: (proj) => CheckFileExists(proj, ['brotli', 'compression']) || CheckPackageInPackageJson(proj, 'brotli'),
        4: (proj) => CheckFileExists(proj, ['lazyload', 'lazy-load', 'loading="lazy"']),
        5: (proj) => CheckCodePattern(proj, /join\s*\(\s*select|find\s*\(\s*\.+pop/),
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
    return CheckGenericFiles(projectDir, item.title);
}
/**
 * Check generic files related to an item
 */
function CheckGenericFiles(projectDir, itemTitle) {
    const titleLower = itemTitle.toLowerCase();
    const filePatterns = [
        /redis/i, /cache/i, /paginate|pagination/i, /brotli|compress/i,
        /lazy|load/i, /webp/i, /debounce|throttle/i,
        /api.?key|secret|token/i, /argon2|hash|argon2id/i,
        /secure|httpOnly/i, /sql|query|escape/i,
        /role|permission|rbac/i, /rollback|migration/i,
        /timeout|deadline/i, /backup|restore|s3|pg_dump/i,
        /opentelemetry|tracing|telemetry/i, /test|__tests__|\.test/i,
        /responsive|media.query|@media/i, /transition|animate|framer/i,
        /skeleton|loader/i, /empty.state|no.data/i,
        /dispatch|optimistic|setState/i, /layout.shift|CLS/i,
        /queue|bull|agenda|bullmq/i, /scale|horizontal|dynamically/i,
        /load.balancer|nginx|haproxy/i, /circuit.breaker|opossum|polka/i,
        /idempotent|key|token/i, /stateless|no.session|token.?based/i,
    ];
    for (const pattern of filePatterns) {
        if (pattern.test(itemTitle)) {
            return CheckFileExists(projectDir, ['config', 'setup', 'init', 'schema']);
        }
    }
    return CheckFileExists(projectDir, ['config', 'setup', 'init']);
}
/**
 * Check if API keys are not hardcoded in the project (for status)
 */
function CheckNoApiKeysInCode(projectDir) {
    try {
        const WalkDir = (dir) => {
            const entries = fs_1.default.readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
                const fullPath = path_1.default.join(dir, entry.name);
                if (entry.isDirectory() && entry.name !== 'node_modules') {
                    if (WalkDir(fullPath))
                        return true;
                }
                else if (entry.isFile() && entry.name.endsWith('.js')) {
                    const content = fs_1.default.readFileSync(fullPath, 'utf-8');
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
        // Return true if NO api keys found (meaning it's properly secured)
        return !WalkDir(projectDir);
    }
    catch (e) {
        return false;
    }
}
/**
 * Check if a package is in package.json (status version)
 */
function CheckPackageInPackageJsonStatus(projectDir, packageName) {
    try {
        const packageJsonPath = path_1.default.join(projectDir, 'package.json');
        if (fs_1.default.existsSync(packageJsonPath)) {
            const packageJson = JSON.parse(fs_1.default.readFileSync(packageJsonPath, 'utf-8'));
            return !!packageJson.dependencies?.[packageName] || !!packageJson.devDependencies?.[packageName];
        }
    }
    catch (e) {
        // Can't read package.json
    }
    return false;
}
