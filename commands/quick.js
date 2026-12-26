"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuickCommand = QuickCommand;
const checklist_1 = require("../checklist");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * Quick command - check SECURE + backups first (per original advice)
 */
function QuickCommand() {
    const projectDir = process.cwd();
    console.log(`\n🔒 PRC niyam Quick Check - SECURE + Backups First\n`);
    console.log(`Project directory: ${projectDir}\n`);
    // Only check SECURE (8-13) and RELIABLE (14, 17) items per original advice
    // "Pehle SECURE aur backups, phir baaki"
    const quickItems = checklist_1.PRC_NIYAM_ITEMS.filter(i => i.category === 'SECURE' || i.id === 14 || i.id === 17);
    let done = 0;
    let total = quickItems.length;
    quickItems.forEach(item => {
        item.implemented = detectImplementation(projectDir, item);
        item.status = item.implemented ? '✅' : '❌';
        if (item.implemented)
            done++;
    });
    // Print results
    console.log(`${done}/${total} SECURE + BACKUP items checked`);
    console.log('  ' + '─'.repeat(40));
    quickItems.forEach(item => {
        console.log(` ${item.status} #${item.promptNumber}. ${item.title}`);
    });
    console.log();
    console.log('📋 Priority Order (per original reel):');
    console.log('   1. SECURE items (8-13) - API keys, rate limiting, auth, SQL injection, RBAC');
    console.log('   2. BACKUP items (17) - Automated backups');
    console.log('   3. Then: Other categories based on need');
    console.log();
    // Show what's missing from SECURE + backups
    const missing = quickItems.filter(i => !i.implemented);
    if (missing.length > 0) {
        console.log(`❌ ${missing.length} SECURE/backup items missing:`);
        missing.forEach(item => {
            console.log(`   - #${item.promptNumber}. ${item.title}`);
        });
        console.log();
    }
    else {
        console.log('🎉 All SECURE + backup items are in place!');
        console.log();
    }
}
/**
 * Detect implementation for quick check items
 */
function detectImplementation(projectDir, item) {
    // Delegate to the same detection logic as audit
    // But we only handle the quick-check subset
    const checkers = {
        // SECURE items
        8: (proj) => CheckNoApiKeysInCode(proj),
        9: (proj) => CheckPackageInPackageJsonQuick(proj, 'express-rate-limit') || CheckPackageInPackageJsonQuick(proj, 'rate-limit'),
        10: (proj) => CheckCodePattern(proj, /argon2\.hash|argon2id|argon2/),
        11: (proj) => CheckCodePattern(proj, /secure:\s*true|httpOnly/),
        12: (proj) => CheckCodePattern(proj, /\.replace|escape|parameterized|prepared/) || CheckFileExistsQuick(proj, ['sql', 'database']),
        13: (proj) => CheckCodePattern(proj, /role|permission|admin|user.*role/),
        // RELIABLE items
        14: (proj) => CheckFileExistsQuick(proj, ['rollback', 'migration:undo']),
        17: (proj) => CheckFileExistsQuick(proj, ['backup', 's3', 'pg_dump']) || CheckPackageInPackageJsonQuick(proj, 'pg-backup'),
    };
    const checker = checkers[item.id];
    if (checker) {
        return checker(projectDir);
    }
    return CheckFileExistsQuick(projectDir, [item.title.toLowerCase()]);
}
/**
 * Check if a package is in package.json (quick version)
 */
function CheckPackageInPackageJsonQuick(projectDir, packageName) {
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
/**
 * Check if a file exists (quick version - only top-level)
 */
function CheckFileExistsQuick(projectDir, possibleNames) {
    try {
        const files = fs_1.default.readdirSync(projectDir);
        for (const name of possibleNames) {
            if (files.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
                return true;
            }
        }
    }
    catch (e) {
        // Directory doesn't exist or can't be read
    }
    return false;
}
/**
 * Check code pattern (quick version)
 */
function CheckCodePattern(projectDir, pattern) {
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
                    if (pattern.test(content)) {
                        return true;
                    }
                }
            }
            return false;
        };
        return WalkDir(projectDir);
    }
    catch (e) {
        return false;
    }
}
