'use strict';

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { exec } = require('child_process');

const APP_VERSION = '1.8.3';
const PORT = 3459;
const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const FALLBACK_NOTES_DIR = path.join(ROOT_DIR, 'notes');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DRAFTS_DIR = path.join(DATA_DIR, 'drafts');
const SESSION_FILE = path.join(DATA_DIR, 'session.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

const allowedExternalFiles = new Set();
const sseClients = new Set();
let cachedConfig = null;
const fileMetaCache = new Map();

function isProbablyBinary(buf) {
  const len = Math.min(buf.length, 4096);
  for (let i = 0; i < len; i++) {
    if (buf[i] === 0) return true;
  }
  return false;
}

const TEXT_EXT_RE = /\.(txt|md|html|htm|css|scss|js|mjs|cjs|ts|tsx|jsx|json|xml|svg|csv|tsv|log|ini|cfg|conf|env|yml|yaml|toml|bat|cmd|vbs|ps1|sh|py|php|sql|srt|vtt|ass|sub)$/i;
const HAS_EXT_RE = /\.[a-zA-Z0-9]{1,8}$/;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function countTxtInDir(dir) {
  try {
    return fs.readdirSync(dir).filter(f => TEXT_EXT_RE.test(f)).length;
  } catch {
    return -1;
  }
}

function detectDesktopDir() {
  const home = os.homedir();
  const stdDesktop = path.join(home, 'Desktop');
  const odDesktop = path.join(home, 'OneDrive', 'Desktop');
  const hasStd = fs.existsSync(stdDesktop);
  const hasOd = fs.existsSync(odDesktop);

  if (hasStd && hasOd) {
    return countTxtInDir(odDesktop) > countTxtInDir(stdDesktop) ? odDesktop : stdDesktop;
  }
  if (hasStd) return stdDesktop;
  if (hasOd) return odDesktop;
  return FALLBACK_NOTES_DIR;
}

function ensureDataDirs() {
  for (const dir of [DATA_DIR, DRAFTS_DIR]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}

function loadConfig() {
  if (cachedConfig && cachedConfig.notesDir && fs.existsSync(cachedConfig.notesDir)) {
    return cachedConfig;
  }
  ensureDataDirs();
  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      if (cfg.notesDir && fs.existsSync(cfg.notesDir)) {
        cachedConfig = cfg;
        return cachedConfig;
      }
    } catch {
      // ignore corrupt config
    }
  }
  const detected = detectDesktopDir();
  if (detected === FALLBACK_NOTES_DIR && !fs.existsSync(FALLBACK_NOTES_DIR)) {
    fs.mkdirSync(FALLBACK_NOTES_DIR, { recursive: true });
  }
  cachedConfig = { notesDir: detected };
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cachedConfig, null, 2), 'utf8');
  return cachedConfig;
}

function saveConfig(cfg) {
  ensureDataDirs();
  cachedConfig = cfg;
  fileMetaCache.clear();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf8');
}

function getNotesDir() {
  const dir = loadConfig().notesDir;
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function safeNotePath(relPath) {
  if (typeof relPath !== 'string' || !relPath.trim()) return null;
  const baseDir = getNotesDir();
  const cleaned = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, cleaned);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

function safeDraftPath(draftId) {
  if (typeof draftId !== 'string') return null;
  const clean = draftId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!clean) return null;
  return path.join(DRAFTS_DIR, `${clean}.txt`);
}

function sanitizeName(name) {
  return String(name || '')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .trim();
}

function sendJSON(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, maxBytes = 10 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload terlalu besar'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON tidak valid'));
      }
    });
    req.on('error', reject);
  });
}

function listAllNotes() {
  const baseDir = getNotesDir();
  const folders = [];
  const files = [];
  const scanSubfolders = (baseDir === FALLBACK_NOTES_DIR);
  const seenPaths = new Set();

  function walk(dir, relBase, depth) {
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dir, entry.name);
      const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (scanSubfolders && depth === 0 && !/^(node_modules|\$RECYCLE\.BIN)$/i.test(entry.name)) {
          folders.push(relPath);
          walk(fullPath, relPath, depth + 1);
        }
      } else if (TEXT_EXT_RE.test(entry.name)) {
        try {
          const stat = fs.statSync(fullPath);
          if (stat.size > 5 * 1024 * 1024) continue;
          seenPaths.add(fullPath);
          let meta = fileMetaCache.get(fullPath);
          if (!meta || meta.mtime !== stat.mtimeMs || meta.size !== stat.size) {
            const content = fs.readFileSync(fullPath, 'utf8');
            const words = content.trim() ? content.trim().split(/\s+/).length : 0;
            const preview = (content.split(/\r?\n/).find(l => l.trim()) || '').trim().slice(0, 90);
            meta = { mtime: stat.mtimeMs, size: stat.size, words, preview };
            fileMetaCache.set(fullPath, meta);
          }
          files.push({
            path: relPath,
            name: entry.name,
            folder: relBase || '',
            mtime: meta.mtime,
            size: meta.size,
            words: meta.words,
            preview: meta.preview
          });
        } catch {
          // skip unreadable file
        }
      }
    }
  }

  walk(baseDir, '', 0);
  for (const k of fileMetaCache.keys()) {
    if (!seenPaths.has(k)) fileMetaCache.delete(k);
  }
  files.sort((a, b) => b.mtime - a.mtime);
  return {
    notesDir: baseDir,
    notesLabel: path.basename(baseDir) || baseDir,
    folders,
    files
  };
}

function searchNotes(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const { files } = listAllNotes();
  const results = [];
  for (const f of files) {
    const fullPath = safeNotePath(f.path);
    if (!fullPath) continue;
    let content = '';
    try {
      content = fs.readFileSync(fullPath, 'utf8');
    } catch {
      continue;
    }
    const nameHit = f.name.toLowerCase().includes(q);
    const idx = content.toLowerCase().indexOf(q);
    if (nameHit || idx !== -1) {
      let snippet = f.preview;
      if (idx !== -1) {
        const start = Math.max(0, idx - 35);
        const end = Math.min(content.length, idx + q.length + 55);
        snippet = (start > 0 ? '…' : '') + content.slice(start, end).replace(/\s+/g, ' ').trim() + (end < content.length ? '…' : '');
      }
      results.push({ ...f, snippet });
    }
  }
  return results;
}

function loadSession() {
  ensureDataDirs();
  if (!fs.existsSync(SESSION_FILE)) {
    return {
      tabs: [],
      activeTabId: null,
      settings: {
        wpm: 145,
        pauseSec: 0.45,
        newlineSec: 0.18,
        fontSize: 15,
        fontMode: 'sans',
        sidebarOpen: true
      }
    };
  }
  try {
    return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
  } catch {
    return { tabs: [], activeTabId: null, settings: {} };
  }
}

function saveSession(data) {
  ensureDataDirs();
  fs.writeFileSync(SESSION_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  try {
    rel = decodeURIComponent(rel);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }
  const fullPath = path.resolve(PUBLIC_DIR, '.' + rel);
  if (!fullPath.startsWith(PUBLIC_DIR + path.sep) && fullPath !== PUBLIC_DIR) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.ico' ? 'public, max-age=86400' : 'no-cache'
  });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = urlObj.pathname;

  try {
    if (pathname === '/api/events' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      });
      if (res.flushHeaders) res.flushHeaders();
      res.write('data: {"type":"connected"}\n\n');
      sseClients.add(res);
      const hb = setInterval(() => {
        try { res.write(': ping\n\n'); } catch {}
      }, 20000);
      req.on('close', () => {
        clearInterval(hb);
        sseClients.delete(res);
      });
      return;
    }

    if (pathname === '/api/open-in-existing' && req.method === 'POST') {
      const body = await readBody(req);
      if (sseClients.size === 0) {
        return sendJSON(res, 200, { handled: false });
      }
      const msg = JSON.stringify({ type: 'open-external', path: String(body.path || '').trim() });
      for (const client of sseClients) {
        try { client.write(`data: ${msg}\n\n`); } catch {}
      }
      return sendJSON(res, 200, { handled: true });
    }

    if (pathname === '/api/ping' && req.method === 'GET') {
      return sendJSON(res, 200, { ok: true, app: 'Yora Script', version: APP_VERSION });
    }

    if (pathname === '/api/config' && req.method === 'GET') {
      const cfg = loadConfig();
      return sendJSON(res, 200, {
        notesDir: cfg.notesDir,
        notesLabel: path.basename(cfg.notesDir) || cfg.notesDir,
        desktopDir: detectDesktopDir(),
        appNotesDir: FALLBACK_NOTES_DIR
      });
    }

    if (pathname === '/api/config' && req.method === 'POST') {
      const body = await readBody(req);
      let target = String(body.notesDir || '').trim();
      if (body.preset === 'desktop') target = detectDesktopDir();
      if (body.preset === 'app') target = FALLBACK_NOTES_DIR;
      if (!target) return sendJSON(res, 400, { error: 'Path folder kosong' });
      const resolved = path.resolve(target);
      if (!fs.existsSync(resolved)) {
        fs.mkdirSync(resolved, { recursive: true });
      }
      if (!fs.statSync(resolved).isDirectory()) {
        return sendJSON(res, 400, { error: 'Path bukan folder' });
      }
      saveConfig({ notesDir: resolved });
      return sendJSON(res, 200, {
        ok: true,
        notesDir: resolved,
        notesLabel: path.basename(resolved) || resolved
      });
    }

    if (pathname === '/api/open-folder' && req.method === 'POST') {
      const dir = getNotesDir();
      if (process.platform === 'win32') {
        exec(`explorer "${dir}"`);
      }
      return sendJSON(res, 200, { ok: true, path: dir });
    }

    if (pathname === '/api/pick-file' && req.method === 'POST') {
      if (process.platform !== 'win32') {
        return sendJSON(res, 200, { ok: true, paths: [], fallback: true });
      }
      const ps = [
        '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
        'Add-Type -AssemblyName System.Windows.Forms',
        '$owner = New-Object System.Windows.Forms.Form',
        '$owner.TopMost = $true',
        '$f = New-Object System.Windows.Forms.OpenFileDialog',
        '$f.Title = "Buka File di Yora Script"',
        '$f.Filter = "Semua File (*.*)|*.*|Teks & Kode (*.txt;*.md;*.html;*.css;*.js;*.json;*.srt)|*.txt;*.md;*.html;*.css;*.js;*.json;*.srt"',
        '$f.Multiselect = $true',
        'if ($f.ShowDialog($owner) -eq [System.Windows.Forms.DialogResult]::OK) { $f.FileNames | ForEach-Object { [Console]::Out.WriteLine($_) } }',
        '$owner.Dispose()'
      ].join('; ');
      const encoded = Buffer.from(ps, 'utf16le').toString('base64');
      return exec(`powershell -NoProfile -STA -EncodedCommand ${encoded}`, { encoding: 'utf8', maxBuffer: 1024 * 1024 }, (err, stdout) => {
        if (err) return sendJSON(res, 500, { error: 'Gagal membuka dialog file' });
        const paths = String(stdout || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        sendJSON(res, 200, { ok: true, paths });
      });
    }

    if (pathname === '/api/external/open' && req.method === 'POST') {
      const body = await readBody(req);
      const rawPath = String(body.path || '').trim();
      if (!rawPath) return sendJSON(res, 400, { error: 'Path file kosong' });
      const resolved = path.resolve(rawPath);
      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        return sendJSON(res, 404, { error: 'File tidak ditemukan: ' + resolved });
      }
      const stat = fs.statSync(resolved);
      if (stat.size > 5 * 1024 * 1024) {
        return sendJSON(res, 400, { error: 'File terlalu besar (> 5 MB)' });
      }
      const buf = fs.readFileSync(resolved);
      if (isProbablyBinary(buf)) {
        return sendJSON(res, 400, { error: 'File ini adalah file biner (bukan teks)' });
      }
      allowedExternalFiles.add(resolved);
      return sendJSON(res, 200, {
        ok: true,
        path: resolved,
        name: path.basename(resolved),
        content: buf.toString('utf8'),
        mtime: stat.mtimeMs
      });
    }

    if (pathname === '/api/external/save' && req.method === 'POST') {
      const body = await readBody(req);
      const resolved = path.resolve(String(body.path || '').trim());
      if (!allowedExternalFiles.has(resolved)) {
        return sendJSON(res, 403, { error: 'File belum dibuka lewat Yora Script' });
      }
      fs.writeFileSync(resolved, String(body.content ?? ''), 'utf8');
      const stat = fs.statSync(resolved);
      return sendJSON(res, 200, { ok: true, path: resolved, mtime: stat.mtimeMs });
    }

    if (pathname === '/api/notes' && req.method === 'GET') {
      const q = urlObj.searchParams.get('q');
      if (q && q.trim()) {
        return sendJSON(res, 200, { results: searchNotes(q) });
      }
      return sendJSON(res, 200, listAllNotes());
    }

    if (pathname === '/api/note' && req.method === 'GET') {
      const rel = urlObj.searchParams.get('path');
      const full = safeNotePath(rel);
      if (!full || !fs.existsSync(full)) {
        return sendJSON(res, 404, { error: 'File tidak ditemukan' });
      }
      const content = fs.readFileSync(full, 'utf8');
      const stat = fs.statSync(full);
      return sendJSON(res, 200, {
        path: rel.replace(/\\/g, '/'),
        name: path.basename(full),
        content,
        mtime: stat.mtimeMs
      });
    }

    if (pathname === '/api/note' && req.method === 'POST') {
      const body = await readBody(req);
      let rel = body.path;
      if (!rel && body.name) {
        const cleanName = sanitizeName(body.name);
        if (!cleanName) return sendJSON(res, 400, { error: 'Nama file kosong' });
        const finalName = HAS_EXT_RE.test(cleanName) ? cleanName : `${cleanName}.txt`;
        const cleanFolder = sanitizeName(body.folder || '');
        rel = cleanFolder ? `${cleanFolder}/${finalName}` : finalName;
      }
      const full = safeNotePath(rel);
      if (!full) return sendJSON(res, 400, { error: 'Path tidak valid' });
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, String(body.content ?? ''), 'utf8');
      const stat = fs.statSync(full);
      return sendJSON(res, 200, {
        ok: true,
        path: rel.replace(/\\/g, '/'),
        name: path.basename(full),
        mtime: stat.mtimeMs
      });
    }

    if (pathname === '/api/note/rename' && req.method === 'POST') {
      const body = await readBody(req);
      const baseDir = getNotesDir();
      const oldFull = safeNotePath(body.oldPath);
      if (!oldFull || !fs.existsSync(oldFull)) {
        return sendJSON(res, 404, { error: 'File lama tidak ditemukan' });
      }
      const cleanName = sanitizeName(body.newName);
      if (!cleanName) return sendJSON(res, 400, { error: 'Nama baru kosong' });
      const finalName = HAS_EXT_RE.test(cleanName) ? cleanName : `${cleanName}.txt`;
      const cleanFolder = body.newFolder !== undefined
        ? sanitizeName(body.newFolder)
        : path.relative(baseDir, path.dirname(oldFull)).replace(/\\/g, '/');
      const newRel = cleanFolder && cleanFolder !== '.' ? `${cleanFolder}/${finalName}` : finalName;
      const newFull = safeNotePath(newRel);
      if (!newFull) return sendJSON(res, 400, { error: 'Path tujuan tidak valid' });
      if (newFull !== oldFull && fs.existsSync(newFull)) {
        return sendJSON(res, 409, { error: 'File dengan nama itu sudah ada' });
      }
      fs.mkdirSync(path.dirname(newFull), { recursive: true });
      fs.renameSync(oldFull, newFull);
      return sendJSON(res, 200, { ok: true, path: newRel, name: finalName });
    }

    if (pathname === '/api/note' && req.method === 'DELETE') {
      const rel = urlObj.searchParams.get('path');
      const full = safeNotePath(rel);
      if (!full || !fs.existsSync(full)) {
        return sendJSON(res, 404, { error: 'File tidak ditemukan' });
      }
      fs.unlinkSync(full);
      return sendJSON(res, 200, { ok: true });
    }

    if (pathname === '/api/folder' && req.method === 'POST') {
      const body = await readBody(req);
      const clean = sanitizeName(body.name);
      if (!clean) return sendJSON(res, 400, { error: 'Nama folder kosong' });
      const full = safeNotePath(clean);
      if (!full) return sendJSON(res, 400, { error: 'Nama folder tidak valid' });
      fs.mkdirSync(full, { recursive: true });
      return sendJSON(res, 200, { ok: true, folder: clean });
    }

    if (pathname === '/api/draft' && req.method === 'GET') {
      const id = urlObj.searchParams.get('id');
      const full = safeDraftPath(id);
      if (!full || !fs.existsSync(full)) {
        return sendJSON(res, 200, { id, content: '' });
      }
      return sendJSON(res, 200, { id, content: fs.readFileSync(full, 'utf8') });
    }

    if (pathname === '/api/draft' && req.method === 'POST') {
      const body = await readBody(req);
      const full = safeDraftPath(body.id);
      if (!full) return sendJSON(res, 400, { error: 'Draft ID tidak valid' });
      ensureDataDirs();
      fs.writeFileSync(full, String(body.content ?? ''), 'utf8');
      return sendJSON(res, 200, { ok: true, id: body.id });
    }

    if (pathname === '/api/draft' && req.method === 'DELETE') {
      const id = urlObj.searchParams.get('id');
      const full = safeDraftPath(id);
      if (full && fs.existsSync(full)) fs.unlinkSync(full);
      return sendJSON(res, 200, { ok: true });
    }

    if (pathname === '/api/session' && req.method === 'GET') {
      return sendJSON(res, 200, loadSession());
    }

    if (pathname === '/api/session' && req.method === 'POST') {
      const body = await readBody(req);
      saveSession(body);
      return sendJSON(res, 200, { ok: true });
    }

    if (pathname === '/api/shutdown' && req.method === 'POST') {
      sendJSON(res, 200, { ok: true });
      setTimeout(() => process.exit(0), 150);
      return;
    }

    serveStatic(req, res, pathname);
  } catch (err) {
    sendJSON(res, 500, { error: err.message || 'Server error' });
  }
});

loadConfig();

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Yora Script sudah berjalan di http://localhost:${PORT}`);
    process.exit(0);
  }
  console.error(err);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Yora Script v${APP_VERSION} aktif di http://localhost:${PORT} (Lokasi: ${getNotesDir()})`);
});
