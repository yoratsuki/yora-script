'use strict';

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { exec } = require('child_process');

const APP_VERSION = '2.0.4';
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

function extKey(p) {
  const resolved = path.resolve(String(p || ''));
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function isProbablyBinary(buf) {
  if (!buf || buf.length === 0) return false;
  // Allow UTF-16LE / UTF-16BE text files with BOM
  if (buf.length >= 2 && ((buf[0] === 0xFF && buf[1] === 0xFE) || (buf[0] === 0xFE && buf[1] === 0xFF))) {
    return false;
  }
  const len = Math.min(buf.length, 4096);
  for (let i = 0; i < len; i++) {
    if (buf[i] === 0) return true;
  }
  return false;
}

function decodeTextBuffer(buf) {
  if (!buf || buf.length === 0) return '';
  if (buf.length >= 2 && buf[0] === 0xFF && buf[1] === 0xFE) {
    return buf.slice(2).toString('utf16le');
  }
  if (buf.length >= 2 && buf[0] === 0xFE && buf[1] === 0xFF) {
    const body = Buffer.from(buf.slice(2));
    if (body.length % 2 === 1) body.slice(0, body.length - 1).swap16();
    else body.swap16();
    return body.toString('utf16le');
  }
  let text = buf.toString('utf8');
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  return text;
}

const TEXT_EXT_RE = /\.(txt|md|mdx|markdown|html|htm|css|scss|sass|less|js|mjs|cjs|ts|tsx|jsx|vue|svelte|astro|json|jsonc|jsonl|ndjson|xml|svg|csv|tsv|log|ini|cfg|conf|env|yml|yaml|toml|bat|cmd|vbs|ps1|sh|py|php|rb|pl|lua|go|rs|java|kt|swift|dart|c|cc|cpp|h|hpp|cs|sql|graphql|gql|prisma|srt|vtt|ass|sub|lrc|reg|properties|webmanifest|editorconfig|gitignore|gitattributes|htaccess|nfo|rss|atom|plist|tex|cue|m3u|m3u8)$/i;
const HAS_EXT_RE = /(?:^\.[a-zA-Z0-9_-]+$|\.[a-zA-Z0-9_-]{1,16}$)/;
const SKIP_DIRS_RE = /^(\.git|node_modules|chrome-profile|\$RECYCLE\.BIN|System Volume Information)$/i;
const MAX_LISTED_FILES = 500;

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

function isDesktopRootDir(dir) {
  const home = os.homedir();
  const norm = p => {
    const r = path.resolve(p).replace(/[\\/]+$/, '');
    return process.platform === 'win32' ? r.toLowerCase() : r;
  };
  const target = norm(dir);
  return target === norm(path.join(home, 'Desktop')) || target === norm(path.join(home, 'OneDrive', 'Desktop'));
}

function safeNotePath(relPath) {
  if (typeof relPath !== 'string' || !relPath.trim() || relPath.includes('\0')) return null;
  const baseDir = path.resolve(getNotesDir());
  const cleaned = relPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, cleaned);
  const rel = path.relative(baseDir, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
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

function sanitizeRelFolder(folderPath) {
  const parts = String(folderPath || '')
    .replace(/\\/g, '/')
    .split('/')
    .map(seg => sanitizeName(seg))
    .filter(seg => seg && seg !== '.' && seg !== '..');
  return parts.join('/');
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
  const scanSubfolders = !isDesktopRootDir(baseDir);
  const maxDepth = scanSubfolders ? 4 : 0;
  const seenPaths = new Set();

  function walk(dir, relBase, depth) {
    if (files.length >= MAX_LISTED_FILES) return;
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (files.length >= MAX_LISTED_FILES) break;
      const fullPath = path.join(dir, entry.name);
      const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (entry.name.startsWith('.') || SKIP_DIRS_RE.test(entry.name)) continue;
        if (scanSubfolders && depth < maxDepth) {
          folders.push(relPath);
          walk(fullPath, relPath, depth + 1);
        }
      } else if (TEXT_EXT_RE.test(entry.name)) {
        if (entry.name.startsWith('.') && isDesktopRootDir(baseDir)) continue;
        try {
          const stat = fs.statSync(fullPath);
          if (!stat.isFile() || stat.size > 5 * 1024 * 1024) continue;
          seenPaths.add(fullPath);
          let meta = fileMetaCache.get(fullPath);
          if (!meta || meta.mtime !== stat.mtimeMs || meta.size !== stat.size) {
            const buf = fs.readFileSync(fullPath);
            if (isProbablyBinary(buf)) continue;
            const content = decodeTextBuffer(buf);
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
      const buf = fs.readFileSync(fullPath);
      if (isProbablyBinary(buf)) continue;
      content = decodeTextBuffer(buf);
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

function seedAllowedExternalFromSession() {
  try {
    const sess = loadSession();
    for (const t of sess.tabs || []) {
      if (t && t.type === 'external' && typeof t.path === 'string' && t.path.trim()) {
        allowedExternalFiles.add(extKey(t.path));
      }
    }
  } catch {
    // ignore
  }
}

function saveSession(data) {
  ensureDataDirs();
  for (const t of (data && data.tabs) || []) {
    if (t && t.type === 'external' && typeof t.path === 'string' && t.path.trim()) {
      allowedExternalFiles.add(extKey(t.path));
    }
  }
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
seedAllowedExternalFromSession();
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
        '$f.Filter = "Semua File (*.*)|*.*|Teks & Kode (*.txt;*.md;*.html;*.htm;*.css;*.scss;*.js;*.mjs;*.ts;*.jsx;*.tsx;*.json;*.xml;*.svg;*.yml;*.yaml;*.py;*.php;*.sql;*.bat;*.ps1;*.ini;*.log;*.srt)|*.txt;*.md;*.html;*.htm;*.css;*.scss;*.js;*.mjs;*.ts;*.jsx;*.tsx;*.json;*.xml;*.svg;*.yml;*.yaml;*.py;*.php;*.sql;*.bat;*.ps1;*.ini;*.log;*.srt"',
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
      allowedExternalFiles.add(extKey(resolved));
      return sendJSON(res, 200, {
        ok: true,
        path: resolved,
        name: path.basename(resolved),
        content: decodeTextBuffer(buf),
        mtime: stat.mtimeMs
      });
    }

    if (pathname === '/api/external/save' && req.method === 'POST') {
      const body = await readBody(req);
      const rawPath = String(body.path || '').trim();
      if (!rawPath) return sendJSON(res, 400, { error: 'Path file kosong' });
      const resolved = path.resolve(rawPath);
      if (!allowedExternalFiles.has(extKey(resolved))) {
        return sendJSON(res, 403, { error: 'File belum dibuka lewat Yora Script' });
      }
      fs.mkdirSync(path.dirname(resolved), { recursive: true });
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
      const stat = fs.statSync(full);
      if (!stat.isFile()) {
        return sendJSON(res, 400, { error: 'Path bukan file' });
      }
      if (stat.size > 5 * 1024 * 1024) {
        return sendJSON(res, 400, { error: 'File terlalu besar (> 5 MB)' });
      }
      const buf = fs.readFileSync(full);
      if (isProbablyBinary(buf)) {
        return sendJSON(res, 400, { error: 'File ini adalah file biner (bukan teks)' });
      }
      return sendJSON(res, 200, {
        path: rel.replace(/\\/g, '/').replace(/^\/+/, ''),
        name: path.basename(full),
        content: decodeTextBuffer(buf),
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
        const cleanFolder = sanitizeRelFolder(body.folder || '');
        rel = cleanFolder ? `${cleanFolder}/${finalName}` : finalName;
      }
      const full = safeNotePath(rel);
      if (!full) return sendJSON(res, 400, { error: 'Path tidak valid' });
      if (fs.existsSync(full) && !fs.statSync(full).isFile()) {
        return sendJSON(res, 400, { error: 'Path tujuan adalah folder, bukan file' });
      }
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, String(body.content ?? ''), 'utf8');
      const stat = fs.statSync(full);
      fileMetaCache.delete(full);
      return sendJSON(res, 200, {
        ok: true,
        path: rel.replace(/\\/g, '/').replace(/^\/+/, ''),
        name: path.basename(full),
        mtime: stat.mtimeMs
      });
    }

    if (pathname === '/api/note/rename' && req.method === 'POST') {
      const body = await readBody(req);
      const baseDir = path.resolve(getNotesDir());
      const oldFull = safeNotePath(body.oldPath);
      if (!oldFull || !fs.existsSync(oldFull) || !fs.statSync(oldFull).isFile()) {
        return sendJSON(res, 404, { error: 'File lama tidak ditemukan' });
      }
      const cleanName = sanitizeName(body.newName);
      if (!cleanName) return sendJSON(res, 400, { error: 'Nama baru kosong' });
      const finalName = HAS_EXT_RE.test(cleanName) ? cleanName : `${cleanName}.txt`;
      const cleanFolder = body.newFolder !== undefined
        ? sanitizeRelFolder(body.newFolder)
        : sanitizeRelFolder(path.relative(baseDir, path.dirname(oldFull)));
      const newRel = cleanFolder ? `${cleanFolder}/${finalName}` : finalName;
      const newFull = safeNotePath(newRel);
      if (!newFull) return sendJSON(res, 400, { error: 'Path tujuan tidak valid' });
      const samePath = extKey(newFull) === extKey(oldFull);
      if (!samePath && fs.existsSync(newFull)) {
        return sendJSON(res, 409, { error: 'File dengan nama itu sudah ada' });
      }
      fs.mkdirSync(path.dirname(newFull), { recursive: true });
      fs.renameSync(oldFull, newFull);
      fileMetaCache.delete(oldFull);
      fileMetaCache.delete(newFull);
      return sendJSON(res, 200, { ok: true, path: newRel, name: finalName });
    }

    if (pathname === '/api/note' && req.method === 'DELETE') {
      const rel = urlObj.searchParams.get('path');
      const full = safeNotePath(rel);
      if (!full || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
        return sendJSON(res, 404, { error: 'File tidak ditemukan' });
      }
      fs.unlinkSync(full);
      fileMetaCache.delete(full);
      return sendJSON(res, 200, { ok: true });
    }

    if (pathname === '/api/folder' && req.method === 'POST') {
      const body = await readBody(req);
      const clean = sanitizeRelFolder(body.name);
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
seedAllowedExternalFromSession();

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
