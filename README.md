# prc-niyam-cli

**Production Readiness Checklist** — a CLI tool that checks any Node.js project against 31 production best practices.

## 🔒 Safety First

**prc-niyam-cli** runs **entirely on your local machine**. All commands (`audit`, `quick`, `status`, `fix`) are local-only. No data is sent anywhere, no API keys are required, and nothing leaves your computer.

**The dashboard** (`prc-niyam ui`) also runs locally on `127.0.0.1:3177` — fully private, no external servers.

### ✅ What It Does

- Scans the current project for 31 production readiness best practices
- Checks config files, `package.json` dependencies, and code patterns
- Auto-scaffolds some missing items after asking for confirmation
- Prioritizes SECURE items and backups first

### ❌ What It Does NOT Do

- Does NOT send data to external servers or APIs
- Does NOT require API keys, tokens, or credentials
- Does NOT modify anything outside the current project folder
- Does NOT run `npm install` (it only edits `package.json`)

### 🛡️ Safety Features

1. **Local-only execution** — all analysis happens on your machine
2. **No secrets in code** — never hardcodes credentials
3. **Confirmation before changes** — `fix` asks before touching files
4. **Project guard** — refuses to run outside a folder with `package.json`
5. **MIT licensed**

## 📋 Checklist Items

### ⚡ FAST (7 items)
1. Redis Caching
2. API Pagination
3. Brotli Compression
4. Lazy-load Images
5. Fix N+1 Queries
6. Convert to WebP
7. Debounce Search

### 🔒 SECURE (6 items) — Priority #1
8. API Keys on Server
9. Rate Limiting
10. Argon2id Password Hashing
11. Secure Cookies
12. SQL Injection Prevention
13. RBAC Implementation

### 🛟 RELIABLE (6 items)
14. Automated Rollbacks
15. p95 Latency Monitoring
16. API Timeouts
17. Automated Backups
18. OpenTelemetry Tracing
19. Integration Tests

### ✨ PRETTY (6 items)
20. Responsive Layouts
21. Smooth Page Transitions
22. Skeleton Loaders
23. Proper Empty States
24. Optimistic UI
25. Prevent Layout Shifts

### 📈 SCALABLE (6 items)
26. Job Queue
27. Horizontal Scaling
28. Load Balancing
29. Circuit Breakers
30. Idempotency Keys
31. Stateless Servers

## 📦 Installation

```bash
# From this folder, install globally
npm install -g .

# Or use npx
npx prc-niyam audit
```

## 🚀 Usage

Run inside a project folder (must contain `package.json`):

```bash
prc-niyam audit      # Full check against all items (local, private)
prc-niyam quick      # SECURE + backups only (local, private)
prc-niyam status     # Progress bars (local, private)
prc-niyam fix        # Scaffold missing items (asks first, local)
prc-niyam ui         # Open the local dashboard in your browser (127.0.0.1:3177, private)
```

**Flags:**
- `-d, --dir <path>` — specify a project directory (default: current folder)
- `--version, -v` — show the version

### Example Output

```
🔍 PRC niyam — Audit

⚡ FAST       6/7   ✗ API Pagination
🔒 SECURE    5/6   ✗ API Keys on Server
🛟 RELIABLE  3/6   ✗ Automated Rollbacks, Automated Backups, OpenTelemetry Tracing
✨ PRETTY     5/6   ✗ Smooth Page Transitions
📈 SCALABLE  6/6   ✓

25/31 done (81%) — 6 missing
🔒 Priority: fix SECURE + backups first
```

## 🎯 Priority Order

> **"Pehle SECURE aur backups, phir baaki. SCALABLE tab, jab users sach mein badhein."**

1. **SECURE** items (8–13)
2. **Backups / rollbacks** (14, 17)
3. Then other categories as needed
4. **SCALABLE** items (26–31) when users actually grow

## 🛠️ Fix Behavior

- Shows which missing items can be auto-scaffolded
- Asks for confirmation before changing anything
- Auto-scaffolds 6 items: #1, #8, #9, #10, #19, #29
  - adds dependencies to `package.json`
  - creates `config/`, `secrets/`, `__tests__/` files
- All other missing items are listed as manual work
- Created `secrets/` and `config/` folders are `.gitignored` by default

## 📜 License

MIT — see [LICENSE](LICENSE).

## 🙏 Acknowledgments

- All open source packages mentioned in the checklist
- The developer community building production-ready applications

---

**⭐ Star this repo if it helps your projects become production-ready!**
