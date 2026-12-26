#!/usr/bin/env node
import { AuditCommand } from './commands/audit';
import { QuickCommand } from './commands/quick';
import { StatusCommand } from './commands/status';
import { FixCommand } from './commands/fix';

const args = process.argv.slice(2);

const command = args[0];

switch (command) {
  case 'audit':
    AuditCommand();
    break;
  case 'quick':
    QuickCommand();
    break;
  case 'status':
    StatusCommand();
    break;
  case 'fix':
    FixCommand();
    break;
  default:
    console.log(`Usage: prc-niyam <command>
  
Commands:
  audit    Full audit of project against PRC niyam 32-item checklist
  quick    Quick check - SECURE + backups first
  status     Show current PRC niyam compliance status
  fix      Auto-fix what's possible

If no command is provided, shows this help message.
`);
}