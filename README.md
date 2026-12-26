# prc-niyam-cli

**Production Readiness Checklist** - A CLI tool that checks any Node.js project against 32 best practices for production-ready applications.

## 🔒 SAFETY FIRST - READ THIS BEFORE USE

### This Tool Runs Locally Only

**prc-niyam-cli** runs **entirely on your local machine**. Nothing is sent to external servers, no API keys are required, and no data leaves your computer.

### ✅ What This Tool Does

- Scans your project directory for 32 production readiness best practices
- Checks configuration files, package.json dependencies, and code patterns
- Auto-scaffolds missing items (creates config files, installs packages)
- Provides priority ordering (SECURE items first, per best practices)

### ✅ What This Tool Does NOT Do

- ❌ Does NOT send any data to external servers or APIs
- ❌ Does NOT require API keys, tokens, or credentials to function
- ❌ Does NOT store or transmit your project's data
- ❌ Does NOT have any remote dependencies or phone-home behavior
- ❌ Does NOT modify anything outside your project directory

### 🛡️ Safety Features

1. **Local-only execution** - All analysis happens in your terminal
2. **No secrets in code** - Never hardcodes API keys or credentials
3. **Explicit user action required** - Auto-scaffold only runs after you confirm
4. **Gitignored outputs** - Created files (secrets/, config/) are gitignored by default
5. **MIT licensed** - Permissive, standard open source license

### 📋 The 32 PRC niyam Items

#### ⚡ FAST (7 items)
1. Redis Caching
2. API Pagination
3. Brotli Compression
4. Lazy-load Images
5. Fix N+1 Queries
6. Convert to WebP
7. Debounce Search

#### 🔒 SECURE (6 items) **(Priority #1)**

8. API Keys on Server
9. Rate Limiting
10. Argon2id Password Hashing
11. Secure Cookies
12. SQL Injection Prevention
13. RBAC Implementation

#### 🛟 RELIABLE (6 items)
14. Automated Rollbacks
15. p95 Latency Monitoring
16. API Timeouts
17. Automated Backups
18. OpenTelemetry Tracing
19. Integration Tests

#### ✨ PRETTY (6 items)
20. Responsive Layouts
21. Smooth Page Transitions
22. Skeleton Loaders
23. Proper Empty States
24. Optimistic UI
25. Prevent Layout Shifts

#### 📈 SCALABLE (6 items)
26. Job Queue
27. Horizontal Scaling
28. Load Balancing
29. Circuit Breakers
30. Idempotency Keys
31. Stateless Servers

### 📦 Installation

```bash
# Using npx (recommended, no install needed)
npx prc-niyam

# Or install globally
npm install -g ./package.json
```

### � usage

```bash
prc-niyam audit      # Full audit against 32-item checklist
prc-niyam quick      # Quick check - SECURE + backups first
prc-niyam status     # Show compliance status
prc-niyam fix        # Auto-scaffold missing items
```

### 📊 Example Output

```
⚡ FAST (6/7 - 86%)  ✅ #1 Redis Caching  ❌ #2 API Pagination
🔒 SECURE (5/6 - 83%)  ❌ #8 API Keys on Server  ✅ #9 Rate Limiting
📊 Overall: 25/31 (81%)

🔒 Priority: SECURE items missing - address these first!
```

### 🎯 Priority Order (Highly Recommended)

> **"Pehle SECURE aur backups, phir baaki. SCALABLE tab, jab users sach mein badhein."**

**First:** Address SECURE items (8-13) and automated backups (17)  
**Then:** Other categories based on your needs  
**When users grow:** SCALABLE items (26-31) become priority

### 🛠️ How Auto-Scaffold Works

When you run `prc-niyam fix`, the tool:

1. **Shows** which items are missing
2. **Asks** for confirmation before making changes
3. **Creates** config files (e.g., `config/redis.config.js`)
4. **Modifies** `package.json` to add dependencies
5. **Generates** sample code (tests, middleware, etc.)
6. **All created files** go into `secrets/` or `config/` directories
7. **These directories** are `.gitignored` by default

### 📜 License

MIT License - See [LICENSE](LICENSE) for details.

### 💡 Inspiration

Inspired by [samajhgaya.tech](https://samajhgaya.tech)'s Instagram reel on taking vibe-coded apps production-ready.

### 🙏 Acknowledgments

- The 32-prompt framework from the original viral Instagram reel
- All open source packages mentioned in the checklist
- The developer community building production-ready applications

---

## 🆘 Need Help?

- Check the [Issues](https://github.com/your-username/prc-niyam-cli/issues) section
- Review the [Wiki](https://github.com/your-username/prc-niyam-cli/wiki) (if created)
- Contact maintainers through GitHub

---

**⭐ Star this repo if it helps your projects become production-ready!**