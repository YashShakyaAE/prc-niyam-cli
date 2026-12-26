// prc-niyam local web dashboard
// Serves a small local-only dashboard on 127.0.0.1

const http = require('http');
const { exec } = require('child_process');

const DEFAULT_PORT = 3177;

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>PRC niyam</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0d1117; color: #e6edf3; }
  .wrap { max-width: 1080px; margin: 0 auto; padding: 28px 20px 60px; }
  h1 { font-size: 26px; margin: 0 0 4px; }
  .sub { color: #8b949e; margin: 0 0 22px; font-size: 14px; }
  .bar { display: flex; gap: 10px; margin-bottom: 22px; }
  .bar input { flex: 1; padding: 11px 14px; border-radius: 8px; border: 1px solid #30363d; background: #161b22; color: #e6edf3; font-size: 14px; }
  .bar button { padding: 11px 18px; border-radius: 8px; border: 0; background: #238636; color: #fff; font-weight: 600; font-size: 14px; cursor: pointer; }
  .bar button:hover { background: #2ea043; }
  .bar button:disabled { opacity: .5; cursor: default; }
  .error { background: #3d1d1d; border: 1px solid #f85149; color: #ffb3ae; padding: 12px 14px; border-radius: 8px; margin-bottom: 18px; }
  .summary { display: flex; align-items: center; gap: 18px; background: #161b22; border: 1px solid #30363d; border-radius: 10px; padding: 18px 20px; margin-bottom: 18px; }
  .big { font-size: 42px; font-weight: 800; }
  .summary .meta { color: #8b949e; font-size: 14px; }
  .progress { flex: 1; height: 12px; border-radius: 999px; background: #21262d; overflow: hidden; }
  .progress i { display: block; height: 100%; background: linear-gradient(90deg, #238636, #3fb950); }
  .note { color: #d29922; font-size: 14px; margin-bottom: 18px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; }
  .card { background: #161b22; border: 1px solid #30363d; border-radius: 10px; padding: 14px 16px; }
  .card h2 { font-size: 14px; margin: 0 0 10px; display: flex; justify-content: space-between; }
  .card h2 span { color: #8b949e; font-weight: 500; }
  .item { display: flex; gap: 8px; font-size: 13px; padding: 4px 0; border-bottom: 1px dashed #21262d; }
  .item:last-child { border-bottom: 0; }
  .ok { color: #3fb950; }
  .bad { color: #f85149; }
  .tag { margin-left: auto; font-size: 11px; color: #58a6ff; }
  .fixrow { margin-top: 20px; display: flex; gap: 12px; align-items: center; }
  .fixrow button { padding: 11px 18px; border-radius: 8px; border: 0; background: #1f6feb; color: #fff; font-weight: 600; cursor: pointer; }
  .fixrow button:disabled { opacity: .4; cursor: default; }
  .fixrow span { color: #8b949e; font-size: 13px; }
  .toast { margin-top: 12px; color: #3fb950; font-size: 14px; white-space: pre-line; }
  footer { margin-top: 34px; color: #484f58; font-size: 12px; }
</style>
</head>
<body>
<div class="wrap">
  <h1>PRC niyam</h1>
  <p class="sub">Production Readiness Checklist — local dashboard</p>

  <div class="bar">
    <input id="dir" type="text" placeholder="C:\\path\\to\\your\\project" />
    <button id="run">Run Audit</button>
  </div>

  <div id="error" class="error" style="display:none"></div>
  <div id="summary"></div>
  <div id="note" class="note"></div>
  <div id="grid" class="grid"></div>
  <div id="fixrow" class="fixrow" style="display:none">
    <button id="fix">Fix scaffoldable items</button>
    <span id="fixhint"></span>
  </div>
  <div id="toast" class="toast"></div>

  <footer>Runs entirely on your machine — no data leaves this computer.</footer>
</div>

<script>
(function () {
  var dirInput = document.getElementById('dir');
  var runBtn = document.getElementById('run');
  var errBox = document.getElementById('error');
  var summary = document.getElementById('summary');
  var note = document.getElementById('note');
  var grid = document.getElementById('grid');
  var fixrow = document.getElementById('fixrow');
  var fixBtn = document.getElementById('fix');
  var fixhint = document.getElementById('fixhint');
  var toast = document.getElementById('toast');
  var currentMissingFixable = [];

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function showError(msg) {
    errBox.textContent = msg;
    errBox.style.display = msg ? 'block' : 'none';
  }

  function render(data) {
    if (!data.valid) {
      summary.innerHTML = '';
      grid.innerHTML = '';
      note.textContent = '';
      fixrow.style.display = 'none';
      showError('No package.json found in: ' + data.dir + ' — is that a project folder?');
      return;
    }
    showError('');
    toast.textContent = '';
    summary.innerHTML =
      '<div class="big">' + data.pct + '%</div>' +
      '<div class="progress"><i style="width:' + data.pct + '%"></i></div>' +
      '<div class="meta">' + data.done + '/' + data.total + ' done · ' + data.missingCount + ' missing</div>';

    note.textContent = data.secureMissing ? 'Priority: fix SECURE + backups first' : '';

    var html = '';
    data.categories.forEach(function (c) {
      html += '<div class="card"><h2>' + esc(c.label) + '<span>' + c.done + '/' + c.total + '</span></h2>';
      c.items.forEach(function (it) {
        if (it.implemented) {
          html += '<div class="item"><span class="ok">✓</span><span>' + esc(it.title) + '</span></div>';
        } else {
          html += '<div class="item"><span class="bad">✗</span><span>' + esc(it.title) + '</span>' +
            (it.scaffoldable ? '<span class="tag">fixable</span>' : '') + '</div>';
        }
      });
      html += '</div>';
    });
    grid.innerHTML = html;

    currentMissingFixable = data.missingFixable;
    if (currentMissingFixable.length > 0) {
      fixrow.style.display = 'flex';
      fixBtn.disabled = false;
      fixhint.textContent = data.missingFixable.length + ' missing item(s) can be auto-scaffolded';
    } else {
      fixrow.style.display = 'none';
    }
  }

  function audit() {
    var dir = dirInput.value.trim();
    if (!dir) return;
    runBtn.disabled = true;
    fetch('/api/audit?dir=' + encodeURIComponent(dir))
      .then(function (r) { return r.json(); })
      .then(function (data) { runBtn.disabled = false; render(data); })
      .catch(function (e) { runBtn.disabled = false; showError('Request failed: ' + e); });
  }

  runBtn.addEventListener('click', audit);
  dirInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') audit(); });

  fixBtn.addEventListener('click', function () {
    if (!currentMissingFixable.length) return;
    var msg = 'Scaffold ' + currentMissingFixable.length + ' item(s) in:\\n' + dirInput.value.trim() + '\\n\\nThis will edit files. Continue?';
    if (!window.confirm(msg)) return;
    fixBtn.disabled = true;
    fetch('/api/fix', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir: dirInput.value.trim(), ids: currentMissingFixable.map(function (i) { return i.id; }) })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        audit();
        setTimeout(function () { toast.textContent = 'Scaffolded ' + res.fixed.length + ' item(s).'; }, 400);
      })
      .catch(function (e) { fixBtn.disabled = false; showError('Fix failed: ' + e); });
  });

  fetch('/api/default')
    .then(function (r) { return r.json(); })
    .then(function (d) { dirInput.value = d.dir; audit(); });
})();
</script>
</body>
</html>`;

function buildAudit(dir, api) {
  const { PRC_NIYAM_ITEMS, detectImplementation, SCAFFOLDABLE_IDS, isProjectFolder } = api;

  if (!isProjectFolder(dir)) {
    return { valid: false, dir };
  }

  const items = PRC_NIYAM_ITEMS.map(item => ({
    id: item.id,
    promptNumber: item.promptNumber,
    title: item.title,
    category: item.category,
    implemented: detectImplementation(item, dir),
    scaffoldable: SCAFFOLDABLE_IDS.has(item.id),
  }));

  const cats = [
    { key: 'FAST', label: '⚡ FAST' },
    { key: 'SECURE', label: '🔒 SECURE' },
    { key: 'RELIABLE', label: '🛟 RELIABLE' },
    { key: 'PRETTY', label: '✨ PRETTY' },
    { key: 'SCALABLE', label: '📈 SCALABLE' },
  ];

  const categories = cats.map(c => {
    const list = items.filter(i => i.category === c.key);
    return {
      key: c.key,
      label: c.label,
      done: list.filter(i => i.implemented).length,
      total: list.length,
      items: list,
    };
  });

  const done = items.filter(i => i.implemented).length;
  const total = items.length;
  const missing = items.filter(i => !i.implemented);

  return {
    valid: true,
    dir,
    done,
    total,
    pct: total ? Math.round((done / total) * 100) : 0,
    missingCount: missing.length,
    secureMissing: missing.some(i => i.category === 'SECURE'),
    missingFixable: missing.filter(i => i.scaffoldable),
    categories,
  };
}

function readBody(req) {
  return new Promise(resolve => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); } catch (e) { resolve({}); }
    });
  });
}

function start(api) {
  const { PRC_NIYAM_ITEMS, scaffoldItem } = api;
  const defaultDir = process.cwd();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    res.setHeader('Content-Type', 'application/json');

    try {
      if (req.method === 'GET' && url.pathname === '/') {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(PAGE);
        return;
      }

      if (req.method === 'GET' && url.pathname === '/api/default') {
        res.end(JSON.stringify({ dir: defaultDir }));
        return;
      }

      if (req.method === 'GET' && url.pathname === '/api/audit') {
        const dir = url.searchParams.get('dir') || defaultDir;
        res.end(JSON.stringify(buildAudit(dir, api)));
        return;
      }

      if (req.method === 'POST' && url.pathname === '/api/fix') {
        const body = await readBody(req);
        const dir = body.dir || defaultDir;
        const ids = Array.isArray(body.ids) ? body.ids : [];
        const fixed = [];
        ids.forEach(id => {
          const item = PRC_NIYAM_ITEMS.find(i => i.id === id);
          if (item && api.SCAFFOLDABLE_IDS.has(item.id)) {
            if (scaffoldItem(item, dir)) fixed.push(id);
          }
        });
        res.end(JSON.stringify({ fixed }));
        return;
      }

      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Not found' }));
    } catch (e) {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: e.message }));
    }
  });

  let port = DEFAULT_PORT;
  server.on('error', err => {
    if (err.code === 'EADDRINUSE' && port < DEFAULT_PORT + 20) {
      port++;
      server.listen(port, '127.0.0.1');
    } else {
      console.error('UI server error:', err.message);
      process.exit(1);
    }
  });

  server.listen(port, '127.0.0.1', () => {
    const addr = server.address();
    const url = 'http://127.0.0.1:' + addr.port;
    console.log('\n🖥️  PRC niyam dashboard: ' + url);
    console.log('   Press Ctrl+C to stop.\n');

    const cmd = process.platform === 'win32'
      ? 'start "" "' + url + '"'
      : process.platform === 'darwin' ? 'open ' + url : 'xdg-open ' + url;
    exec(cmd, () => {});
  });
}

module.exports = { start, buildAudit };
