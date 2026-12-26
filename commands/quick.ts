import { PRC_NIYAM_ITEMS } from '../checklist';
import fs from 'fs';
import path from 'path';

/**
 * Quick command - check SECURE + backups first (per original advice)
 */
export function QuickCommand() {
  const projectDir = process.cwd();
  console.log(`\n🔒 PRC niyam Quick Check - SECURE + Backups First\n`);
  console.log(`Project directory: ${projectDir}\n`);

  // Only check SECURE (8-13) and RELIABLE (14, 17) items per original advice
  // "Pehle SECURE aur backups, phir baaki"
  const quickItems = PRC_NIYAM_ITEMS.filter(
    i => i.category === 'SECURE' || i.id === 14 || i.id === 17
  );

  let done = 0;
  let total = quickItems.length;

  quickItems.forEach(item => {
    item.implemented = detectImplementation(projectDir, item);
    item.status = item.implemented ? '✅' : '❌';
    if (item.implemented) done++;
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
  } else {
    console.log('🎉 All SECURE + backup items are in place!');
    console.log();
  }
}

/**
 * Detect implementation for quick check items
 */
function detectImplementation(projectDir: string, item: typeof PRC_NIYAM_ITEMS[0]): boolean {
  // Delegate to the same detection logic as audit
  // But we only handle the quick-check subset
  const checkers: { [key: number]: (projectDir: string) => boolean } = {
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
function CheckPackageInPackageJsonQuick(projectDir: string, packageName: string): boolean {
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
 * Check if a file exists (quick version - only top-level)
 */
function CheckFileExistsQuick(projectDir: string, possibleNames: string[]): boolean {
  try {
    const files = fs.readdirSync(projectDir);
    for (const name of possibleNames) {
      if (files.some(f => f.toLowerCase().includes(name.toLowerCase()))) {
        return true;
      }
    }
  } catch (e) {
    // Directory doesn't exist or can't be read
  }
  return false;
}

/**
 * Check code pattern (quick version)
 */
function CheckCodePattern(projectDir: string, pattern: RegExp): boolean {
  try {
    const WalkDir = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory() && entry.name !== 'node_modules') {
          if (WalkDir(fullPath)) return true;
        } else if (entry.isFile() && entry.name.endsWith('.js')) {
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