'use strict';

(() => {
  const LAYOUT_KEY = 'yora_script_layout_v2';
  const PROMPT_PATH_KEY = 'yora_script_prompt_path_v2';

  const ICONS = {
    file: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><polyline points="14 3 14 8 19 8"/></svg>',
    edit: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg>',
    trash: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    folder: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>'
  };

  const TARGET_MODES = [
    { id: 'free', label: 'Target: Bebas' },
    { id: 'shorts', label: 'Shorts ≤60d' },
    { id: 'kepikiran', label: 'Kepikiran 3–8m' },
    { id: 'review', label: 'Review 8m+' }
  ];

  const TEMPLATES = {
    metadata: `IDE JUDUL VIDEO
1. 
2. 
3. 

TEKS DALAM THUMBNAIL
1. 
2. 
3. 

DESKRIPSI VIDEO
[Tulis sinopsis singkat 2-3 kalimat di sini]

Judul Manga: 
Author & Artist: 
Bgm: tokyowalker

Playlist
Review Bercerita: https://www.youtube.com/playlist?list=PLbUfp_rCZsl1ttY8rjnL_NQxK5MjpGpe9
Kepikiran Cerita: https://www.youtube.com/playlist?list=PLbUfp_rCZsl3C3B8qYy2BdMvPzYXOifSA
Ngenalin Cerita: https://www.youtube.com/playlist?list=PLbUfp_rCZsl0cz-oeymvCPhff1_2Yr1Vj
Ngerasain Cerita: https://www.youtube.com/playlist?list=PLRm7RI-tdNlE&si=UwO4YK_Oqb64oEFt

Creator Hub: https://www.yoratsuki.my.id/

Disclaimer:
Semua gambar dan panel manga yang ditampilkan dalam video ini adalah milik mangaka dan penerbit aslinya. Video ini dibuat untuk tujuan review, kritik, dan edukasi sesuai dengan kaidah Fair Use.

#MangaRomance #KepikiranCerita

TAGS
review manga, yorutsuki, cerita manga, rekomendasi manga, alur cerita manga, bahas manga

KOMEN BUAT DISEMATKAN
-`,

    shorts: `[Langsung masuk ke cerita di baris pertama...]

[Bangun situasi pelan-pelan pakai baris pendek per napas...]

[Puncak penasaran / reaksi singkat spontan...]

Judul manga nya : [Terjemahan Judul Indo]

---
[Judul Asli Manga]
[TEKS THUMBNAIL]
[Ide Judul Video Shorts]`,

    kepikiran: `[Pembuka cerita / analogi ringan...]

Ceritanya dimulai dari...

[Alur Chapter 1-2 per potongan napas...]

Judul manga ini adalah [Judul Manga].

[Kalimat penutup singkat...]

Mata ne.`,

    review: `BAGIAN 1: [Judul Transisi Bagian 1]

[Tulis narasi bagian 1 di sini...]

BAGIAN 2: [Judul Transisi Bagian 2]

[Tulis narasi bagian 2 di sini...]

BAGIAN 3: [Judul Transisi Bagian 3]

[Tulis narasi bagian 3 di sini...]

BAGIAN 4: [Judul Transisi Bagian 4]

[Tulis narasi penutup di sini...]`,

    ide: `JUDUL MANGA: 
FORMAT: Shorts / Kepikiran / Review Bercerita
STATUS: Ide | Naskah | Rekaman | Edit | Upload
SUMBER / LINK: 

PREMIS / RASA UTAMA:
- 

CATATAN ADEGAN / PANEL PENTING:
- `
  };

  const DEFAULT_LAYOUT = {
    leftWidth: 248,
    rightWidth: 320,
    leftCollapsed: false,
    rightCollapsed: false,
    readFontSize: 22,
    readWidth: 'wide',      // 'medium' (760) | 'wide' (960) | 'spacious' (1200)
    readTheme: 'warm-dark', // 'warm-dark' | 'sepia-dark' | 'paper-light'
    pageWidth: 'wide',      // 'medium' | 'wide' | 'full'
    fontMode: 'sans'        // 'sans' | 'serif' | 'mono'
  };

  const FONT_MODES = [
    { id: 'sans', label: 'Sans', fullLabel: 'Sans (Segoe UI)' },
    { id: 'serif', label: 'Buku', fullLabel: 'Buku (Serif)' },
    { id: 'mono', label: 'Mono', fullLabel: 'Mono (Cascadia Code)' }
  ];

  const state = {
    tabs: [],
    activeTabId: null,
    promptDoc: {
      type: null, // 'file' | 'external' | null
      path: null,
      name: 'prth.txt',
      content: '',
      blocks: [],
      editingIdx: -1
    },
    promptSaveTimer: null,
    folders: [],
    notesDir: '',
    notesLabel: 'Desktop',
    files: [],
    activeFolderFilter: 'ALL',
    searchQuery: '',
    searchResults: null,
    viewMode: 'write', // 'write' | 'read'
    settings: {
      wpm: 145,
      pauseSec: 0.45,
      newlineSec: 0.18,
      fontSize: 15.5,
      fontMode: 'sans',
      sidebarOpen: true
    },
    layout: { ...DEFAULT_LAYOUT },
    saveTimer: null,
    sessionTimer: null,
    statsTimer: null,
    lastSelKey: '',
    lastOutlineKey: '',
    findMatches: [],
    findIndex: -1,
    findCaseSensitive: false,
    modalMode: null,
    modalTargetPath: null,
    dragTabId: null
  };

  const $ = id => document.getElementById(id);

  const el = {
    app: $('app'),
    btnToggleSidebar: $('btnToggleSidebar'),
    btnTogglePromptPanel: $('btnTogglePromptPanel'),
    topActiveTitle: $('topActiveTitle'),
    modeSwitch: $('modeSwitch'),
    readWidthControls: $('readWidthControls'),
    readThemeControls: $('readThemeControls'),
    readFontControls: $('readFontControls'),
    btnReadFontDown: $('btnReadFontDown'),
    readFontVal: $('readFontVal'),
    btnReadFontUp: $('btnReadFontUp'),
    readProgressTrack: $('readProgressTrack'),
    readProgressFill: $('readProgressFill'),
    topSaveBadge: $('topSaveBadge'),
    topSaveText: $('topSaveText'),
    btnToggleFind: $('btnToggleFind'),
    btnShutdown: $('btnShutdown'),
    studioShell: $('studioShell'),
    sidebar: $('sidebar'),
    gutterLeft: $('gutterLeft'),
    centerPanel: $('centerPanel'),
    gutterRight: $('gutterRight'),
    promptPanel: $('promptPanel'),
    btnNewFolder: $('btnNewFolder'),
    btnNewTab: $('btnNewTab'),
    btnTabsAdd: $('btnTabsAdd'),
    tabsContainer: $('tabsContainer'),
    sidebarSearch: $('sidebarSearch'),
    btnClearSearch: $('btnClearSearch'),
    folderFilters: $('folderFilters'),
    fileList: $('fileList'),
    locationLabel: $('locationLabel'),
    btnOpenFolder: $('btnOpenFolder'),
    btnChangeLocation: $('btnChangeLocation'),
    btnImportTxt: $('btnImportTxt'),
    fileImportInput: $('fileImportInput'),
    centerBreadcrumb: $('centerBreadcrumb'),
    btnSaveAs: $('btnSaveAs'),
    saveAsLabel: $('saveAsLabel'),
    btnRenameFile: $('btnRenameFile'),
    btnTemplateMenu: $('btnTemplateMenu'),
    templateDropdown: $('templateDropdown'),
    btnFontMode: $('btnFontMode'),
    btnFontDown: $('btnFontDown'),
    btnFontUp: $('btnFontUp'),
    btnCopyAll: $('btnCopyAll'),
    btnExportTxt: $('btnExportTxt'),
    findBar: $('findBar'),
    findInput: $('findInput'),
    btnFindCase: $('btnFindCase'),
    findCount: $('findCount'),
    btnFindPrev: $('btnFindPrev'),
    btnFindNext: $('btnFindNext'),
    replaceInput: $('replaceInput'),
    btnReplaceOne: $('btnReplaceOne'),
    btnReplaceAll: $('btnReplaceAll'),
    btnCloseFind: $('btnCloseFind'),
    outlineStrip: $('outlineStrip'),
    writeView: $('writeView'),
    editorSheet: $('editorSheet'),
    docSheetTitle: $('docSheetTitle'),
    editorBackdrop: $('editorBackdrop'),
    editor: $('editor'),
    readView: $('readView'),
    readPage: document.querySelector('.read-page'),
    readSheetTitle: $('readSheetTitle'),
    readPageMeta: $('readPageMeta'),
    readContent: $('readContent'),
    readFooterSummary: $('readFooterSummary'),
    saveStatus: $('saveStatus'),
    filePathBadge: $('filePathBadge'),
    shortsMeter: $('shortsMeter'),
    shortsFill: $('shortsFill'),
    shortsBadge: $('shortsBadge'),
    selectionTag: $('selectionTag'),
    statWords: $('statWords'),
    statPauses: $('statPauses'),
    statDuration: $('statDuration'),
    btnTargetMode: $('btnTargetMode'),
    btnVoSettings: $('btnVoSettings'),
    wpmBtnLabel: $('wpmBtnLabel'),
    promptSourceLabel: $('promptSourceLabel'),
    promptCountBadge: $('promptCountBadge'),
    btnAddPromptCard: $('btnAddPromptCard'),
    btnAttachPromptFile: $('btnAttachPromptFile'),
    promptCards: $('promptCards'),
    voPopover: $('voPopover'),
    inputWpm: $('inputWpm'),
    inputPause: $('inputPause'),
    inputNewline: $('inputNewline'),
    valWpm: $('valWpm'),
    valPause: $('valPause'),
    valNewline: $('valNewline'),
    modalBackdrop: $('modalBackdrop'),
    modalTitle: $('modalTitle'),
    modalFolder: $('modalFolder'),
    modalFilename: $('modalFilename'),
    btnModalCancel: $('btnModalCancel'),
    btnModalConfirm: $('btnModalConfirm'),
    dropOverlay: $('dropOverlay'),
    toast: $('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2000);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opts
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function genId(prefix = 'tab') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function normPath(s) {
    return String(s || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
  }

  function basename(p) {
    return String(p || '').split(/[\\/]/).pop() || '';
  }

  function isPromptFileName(val) {
    return basename(val).toLowerCase() === 'prth.txt';
  }

  function isPromptTab(tab) {
    if (!tab) return false;
    return isPromptFileName(tab.name || tab.path || '');
  }

  function getActiveTab() {
    const active = state.tabs.find(t => t.id === state.activeTabId);
    if (active && !isPromptTab(active)) return active;
    return state.tabs.find(t => !isPromptTab(t)) || null;
  }

  function inferTabTitle(tab) {
    if (!tab) return 'Coretan Tanpa Judul';
    if ((tab.type === 'file' || tab.type === 'external') && tab.name) return tab.name;
    if (tab.suggestedName) return tab.suggestedName;
    const first = (tab.content || '').split(/\r?\n/).find(l => l.trim());
    if (first) {
      const clean = first.trim().slice(0, 32);
      return clean + (first.trim().length > 32 ? '…' : '');
    }
    return 'Coretan Tanpa Judul';
  }

  function calcVoStats(text) {
    const trimmed = (text || '').trim();
    if (!trimmed) return { words: 0, chars: 0, pauses: 0, seconds: 0 };
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    const pauses = (trimmed.match(/\.{2,}|…/g) || []).length;
    const nonEmptyLines = trimmed.split(/\r?\n/).filter(l => l.trim().length > 0).length;
    const baseSec = (words / Math.max(60, state.settings.wpm)) * 60;
    const pauseExtra = pauses * state.settings.pauseSec;
    const lineExtra = Math.max(0, nonEmptyLines - 1) * state.settings.newlineSec;
    const seconds = Math.round(baseSec + pauseExtra + lineExtra);
    return { words, chars: text.length, pauses, seconds };
  }

  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function formatDurationLong(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m === 0) return `${s} dtk`;
    if (s === 0) return `${m} mnt`;
    return `${m} mnt ${s} dtk`;
  }

  function formatWords(n) {
    return `${Number(n || 0).toLocaleString('id-ID')} kata`;
  }

  function detectTargetFromName(name) {
    const lower = (name || '').toLowerCase();
    if (lower.includes('short') || lower.includes('ngenalin')) return 'shorts';
    if (lower.includes('kepikiran')) return 'kepikiran';
    if (lower.includes('review')) return 'review';
    return 'free';
  }

  function setSaveIndicator(text, mode = 'saved') {
    if (el.saveStatus) {
      el.saveStatus.textContent = text;
      el.saveStatus.classList.toggle('saving', mode === 'saving');
    }
    if (el.topSaveBadge && el.topSaveText) {
      el.topSaveText.textContent = mode === 'saving' ? 'Menyimpan...' : (mode === 'error' ? 'Gagal simpan' : 'Tersimpan');
      el.topSaveBadge.classList.toggle('saving', mode === 'saving');
      el.topSaveBadge.classList.toggle('error', mode === 'error');
    }
  }

  // ===========================
  // Layout Persistence (localStorage)
  // ===========================
  function loadLayout() {
    try {
      const raw = localStorage.getItem(LAYOUT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state.layout.leftWidth = clamp(Number(parsed.leftWidth) || DEFAULT_LAYOUT.leftWidth, 180, 420);
        state.layout.rightWidth = clamp(Number(parsed.rightWidth) || DEFAULT_LAYOUT.rightWidth, 240, 520);
        state.layout.leftCollapsed = Boolean(parsed.leftCollapsed);
        state.layout.rightCollapsed = Boolean(parsed.rightCollapsed);
        if (parsed.readFontSizeV203 !== undefined) {
          state.layout.readFontSize = clamp(Number(parsed.readFontSizeV203) || DEFAULT_LAYOUT.readFontSize, 16, 32);
        } else {
          state.layout.readFontSize = DEFAULT_LAYOUT.readFontSize;
        }
        state.layout.readTheme = ['warm-dark', 'sepia-dark', 'paper-light'].includes(parsed.readTheme)
          ? parsed.readTheme
          : DEFAULT_LAYOUT.readTheme;
        state.layout.readWidth = ['medium', 'wide', 'spacious'].includes(parsed.readWidth)
          ? parsed.readWidth
          : DEFAULT_LAYOUT.readWidth;
        state.layout.pageWidth = ['medium', 'wide', 'full'].includes(parsed.pageWidth) ? parsed.pageWidth : DEFAULT_LAYOUT.pageWidth;
        if (['sans', 'serif', 'mono'].includes(parsed.fontMode)) {
          state.layout.fontMode = parsed.fontMode;
          state.settings.fontMode = parsed.fontMode;
        }
        return true;
      }
    } catch {
      // ignore invalid storage
    }
    return false;
  }

  function saveLayout() {
    try {
      localStorage.setItem(LAYOUT_KEY, JSON.stringify({
        ...state.layout,
        readFontSizeV203: state.layout.readFontSize
      }));
    } catch {
      // ignore storage quota
    }
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function applyLayout() {
    document.documentElement.style.setProperty('--left-w', `${state.layout.leftWidth}px`);
    document.documentElement.style.setProperty('--right-w', `${state.layout.rightWidth}px`);

    const leftHidden = state.layout.leftCollapsed;
    const rightHidden = state.layout.rightCollapsed;

    el.sidebar.classList.toggle('collapsed', leftHidden);
    el.gutterLeft.classList.toggle('hidden-gutter', leftHidden);
    el.promptPanel.classList.toggle('collapsed', rightHidden);
    el.gutterRight.classList.toggle('hidden-gutter', rightHidden);

    el.btnToggleSidebar.classList.toggle('active', !leftHidden);
    el.btnTogglePromptPanel.classList.toggle('active', !rightHidden);

    if (el.readContent) {
      el.readContent.style.fontSize = `${state.layout.readFontSize}px`;
    }
    if (el.readFontVal) {
      el.readFontVal.textContent = `${state.layout.readFontSize}px`;
    }
    const readWidth = ['medium', 'wide', 'spacious'].includes(state.layout.readWidth)
      ? state.layout.readWidth
      : 'wide';
    if (el.readPage) {
      el.readPage.classList.remove('read-width-medium', 'read-width-wide', 'read-width-spacious');
      el.readPage.classList.add(`read-width-${readWidth}`);
    }
    document.querySelectorAll('.read-width-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.readWidth === readWidth);
    });
    const readTheme = ['warm-dark', 'sepia-dark', 'paper-light'].includes(state.layout.readTheme)
      ? state.layout.readTheme
      : 'warm-dark';
    el.app.dataset.readTheme = readTheme;
    document.querySelectorAll('.read-theme-dot').forEach(dot => {
      dot.classList.toggle('active', dot.dataset.readTheme === readTheme);
    });
    if (el.editorSheet) {
      el.editorSheet.classList.remove('width-medium', 'width-wide', 'width-full');
      el.editorSheet.classList.add(`width-${state.layout.pageWidth || 'wide'}`);
    }
    document.querySelectorAll('.width-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.width === (state.layout.pageWidth || 'wide'));
    });
    autoResizeEditor();
    syncBackdropMetrics();
  }

  function getDocDisplayTitle(tab) {
    if (!tab) return 'Coretan Tanpa Judul';
    if ((tab.type === 'file' || tab.type === 'external') && tab.name) {
      // Strip extension for clean document heading (keep dotfiles like .gitignore intact)
      const n = String(tab.name);
      return n.startsWith('.') ? n : n.replace(/\.[^.]+$/, '') || n;
    }
    if (tab.suggestedName) {
      const s = String(tab.suggestedName);
      return s.startsWith('.') ? s : s.replace(/\.[^.]+$/, '') || s;
    }
    const first = (tab.content || '').split(/\r?\n/).find(l => l.trim());
    if (first) {
      const clean = first.trim().slice(0, 48);
      return clean + (first.trim().length > 48 ? '…' : '');
    }
    return 'Coretan Tanpa Judul';
  }

  function updateDocSheetTitles(tab) {
    const title = getDocDisplayTitle(tab);
    if (el.docSheetTitle) el.docSheetTitle.textContent = title;
    if (el.readSheetTitle) el.readSheetTitle.textContent = title;
  }

  function autoResizeEditor() {
    if (!el.editor || !el.writeView || state.viewMode !== 'write') return;
    const prevScroll = el.writeView.scrollTop;
    el.editor.style.height = 'auto';
    el.editor.style.height = `${Math.max(280, el.editor.scrollHeight)}px`;
    el.writeView.scrollTop = prevScroll;
    syncBackdropMetrics();
  }

  function bindSplitGutters() {
    const startDrag = (side, ev) => {
      ev.preventDefault();
      const gutter = side === 'left' ? el.gutterLeft : el.gutterRight;
      const startX = ev.clientX;
      const startWidth = side === 'left' ? state.layout.leftWidth : state.layout.rightWidth;
      gutter.classList.add('dragging');
      document.body.style.cursor = 'col-resize';

      const onMove = moveEv => {
        const dx = moveEv.clientX - startX;
        if (side === 'left') {
          state.layout.leftWidth = clamp(startWidth + dx, 180, 420);
        } else {
          state.layout.rightWidth = clamp(startWidth - dx, 240, 520);
        }
        applyLayout();
      };

      const onUp = () => {
        gutter.classList.remove('dragging');
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        saveLayout();
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };

    el.gutterLeft.addEventListener('pointerdown', ev => startDrag('left', ev));
    el.gutterRight.addEventListener('pointerdown', ev => startDrag('right', ev));

    el.gutterLeft.addEventListener('dblclick', () => {
      state.layout.leftWidth = DEFAULT_LAYOUT.leftWidth;
      applyLayout();
      saveLayout();
    });
    el.gutterRight.addEventListener('dblclick', () => {
      state.layout.rightWidth = DEFAULT_LAYOUT.rightWidth;
      applyLayout();
      saveLayout();
    });
  }

  // ===========================
  // Session & Content Auto-Save
  // ===========================
  function scheduleSessionSave() {
    clearTimeout(state.sessionTimer);
    state.sessionTimer = setTimeout(saveSessionNow, 250);
  }

  async function saveSessionNow() {
    const payload = {
      tabs: state.tabs.map(t => ({
        id: t.id,
        type: t.type,
        path: t.path || null,
        name: t.name || null,
        targetMode: t.targetMode || 'free'
      })),
      activeTabId: state.activeTabId,
      settings: state.settings
    };
    try {
      await api('/api/session', { method: 'POST', body: JSON.stringify(payload) });
    } catch {
      // silent
    }
  }

  function scheduleContentSave() {
    const tab = getActiveTab();
    if (!tab) return;
    setSaveIndicator('Menyimpan...', 'saving');
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(() => saveTabContent(tab), 420);
  }

  async function saveTabContent(tab, silent = false) {
    if (!tab) return;
    try {
      if (tab.type === 'external' && tab.path) {
        await api('/api/external/save', {
          method: 'POST',
          body: JSON.stringify({ path: tab.path, content: tab.content })
        });
        if (!silent) setSaveIndicator('Tersimpan di file asli', 'saved');
      } else if (tab.type === 'file' && tab.path) {
        await api('/api/note', {
          method: 'POST',
          body: JSON.stringify({ path: tab.path, content: tab.content })
        });
        if (!silent) setSaveIndicator('Tersimpan di PC', 'saved');
        refreshFileListQuiet();
      } else {
        await api('/api/draft', {
          method: 'POST',
          body: JSON.stringify({ id: tab.id, content: tab.content })
        });
        if (!silent) setSaveIndicator('Tersimpan otomatis', 'saved');
      }
    } catch (err) {
      setSaveIndicator('Gagal simpan!', 'error');
      showToast('Gagal menyimpan: ' + err.message);
    }
  }

  let fileRefreshTimer = null;
  function refreshFileListQuiet() {
    clearTimeout(fileRefreshTimer);
    fileRefreshTimer = setTimeout(loadNotesIndex, 700);
  }

  async function flushActiveSave() {
    const prev = getActiveTab();
    if (prev && state.saveTimer) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
      await saveTabContent(prev, true);
    }
    if (state.promptSaveTimer) {
      clearTimeout(state.promptSaveTimer);
      state.promptSaveTimer = null;
      await savePromptDocNow(true);
    }
  }

  function updateActiveTabTitle() {
    const tab = getActiveTab();
    if (!tab) return;
    const title = inferTabTitle(tab);
    if (el.topActiveTitle) el.topActiveTitle.textContent = title;
    updateBreadcrumb(tab);
    updateDocSheetTitles(tab);
    if (tab.type === 'draft') {
      const activeEl = el.tabsContainer.querySelector('.tab-item.active .tab-title');
      if (activeEl && activeEl.textContent !== title) activeEl.textContent = title;
    }
  }

  function updateBreadcrumb(tab) {
    if (!el.centerBreadcrumb || !tab) return;
    if (tab.type === 'file' && tab.path) {
      const parts = String(tab.path).split('/').filter(Boolean);
      const html = ['Proyek', ...parts].map((part, idx, arr) => {
        const safe = escapeHtml(part);
        return idx === arr.length - 1 ? `<strong>${safe}</strong>` : `<span>${safe}</span>`;
      }).join('<span class="crumb-sep">›</span>');
      el.centerBreadcrumb.innerHTML = html;
    } else if (tab.type === 'external' && tab.path) {
      const parent = String(tab.path).split(/[\\/]/).slice(-2, -1)[0] || 'Eksternal';
      el.centerBreadcrumb.innerHTML = `<span>${escapeHtml(parent)}</span><span class="crumb-sep">›</span><strong>${escapeHtml(tab.name || basename(tab.path))}</strong>`;
    } else {
      el.centerBreadcrumb.innerHTML = `<span>Proyek</span><span class="crumb-sep">›</span><strong>${escapeHtml(inferTabTitle(tab))}</strong>`;
    }
  }

  function scheduleStatsUpdate() {
    clearTimeout(state.statsTimer);
    state.statsTimer = setTimeout(updateStatsAndOutline, 120);
  }

  // ===========================
  // Right Panel: Kartu Prompt (prth.txt)
  // ===========================
  function parsePromptBlocks(raw) {
    const text = String(raw || '');
    if (!text.trim()) return [];
    return text
      .split(/\r?\n[ \t]*(?:---+|={3,})[ \t]*(?:\r?\n|$)/)
      .map(b => b.replace(/^\r?\n+|\r?\n+$/g, ''));
  }

  function extractPromptMeta(block, idx) {
    const lines = String(block || '').split(/\r?\n/);
    const firstNonEmpty = (lines.find(l => l.trim()) || '').trim();
    const cleanedTitle = firstNonEmpty.replace(/^#+\s*/, '').replace(/\s+#[\w-]+$/g, '').trim();
    const title = cleanedTitle ? cleanedTitle.slice(0, 48) + (cleanedTitle.length > 48 ? '…' : '') : `Prompt #${idx + 1}`;
    const tagMatch = String(block || '').match(/(?:^|\s)(#[a-zA-Z0-9_-]{2,20})(?=\s|$)/);
    const tag = tagMatch ? tagMatch[1] : `#${idx + 1}`;
    let preview = '';
    const firstIdx = lines.findIndex(l => l.trim());
    if (firstIdx !== -1) {
      const rest = lines.slice(firstIdx + 1).join('\n').trim();
      preview = rest || firstNonEmpty;
    }
    return { title, tag, preview };
  }

  function rememberPromptPath(type, filePath) {
    try {
      if (type && filePath) {
        localStorage.setItem(PROMPT_PATH_KEY, JSON.stringify({ type, path: filePath }));
      }
    } catch {
      // ignore
    }
  }

  function getRememberedPromptPath() {
    try {
      const raw = localStorage.getItem(PROMPT_PATH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async function setPromptDocFromData(type, filePath, name, content, saveMemory = true) {
    state.promptDoc.type = type;
    state.promptDoc.path = filePath;
    state.promptDoc.name = name || basename(filePath) || 'prth.txt';
    state.promptDoc.content = String(content || '');
    state.promptDoc.blocks = parsePromptBlocks(state.promptDoc.content);
    state.promptDoc.editingIdx = -1;
    if (saveMemory) rememberPromptPath(type, filePath);
    if (el.promptSourceLabel) el.promptSourceLabel.textContent = state.promptDoc.name;
    renderPromptCards();
  }

  async function loadPromptDoc() {
    // 1. Check if session already restored a prth.txt tab
    const sessionPrompt = state.tabs.find(t => isPromptTab(t));
    if (sessionPrompt && sessionPrompt.path) {
      await setPromptDocFromData(sessionPrompt.type, sessionPrompt.path, sessionPrompt.name, sessionPrompt.content, true);
      return;
    }

    // 2. Check remembered path in localStorage
    const remembered = getRememberedPromptPath();
    if (remembered && remembered.path) {
      try {
        if (remembered.type === 'external') {
          const data = await api('/api/external/open', {
            method: 'POST',
            body: JSON.stringify({ path: remembered.path })
          });
          await setPromptDocFromData('external', data.path, data.name, data.content, false);
          return;
        }
        const data = await api(`/api/note?path=${encodeURIComponent(remembered.path)}`);
        await setPromptDocFromData('file', data.path, data.name, data.content, false);
        return;
      } catch {
        // fallback below
      }
    }

    // 3. Look inside active notes folder index
    const foundFile = (state.files || []).find(f => isPromptFileName(f.name));
    if (foundFile) {
      try {
        const data = await api(`/api/note?path=${encodeURIComponent(foundFile.path)}`);
        await setPromptDocFromData('file', data.path, data.name, data.content, true);
        return;
      } catch {
        // fall through to empty state
      }
    }

    // 4. Empty unlinked state
    state.promptDoc = { type: null, path: null, name: 'prth.txt', content: '', blocks: [], editingIdx: -1 };
    if (el.promptSourceLabel) el.promptSourceLabel.textContent = 'prth.txt';
    renderPromptCards();
  }

  function schedulePromptSave() {
    setSaveIndicator('Menyimpan...', 'saving');
    clearTimeout(state.promptSaveTimer);
    state.promptSaveTimer = setTimeout(() => savePromptDocNow(false), 400);
  }

  async function savePromptDocNow(silent = false) {
    if (!state.promptDoc.type || !state.promptDoc.path) return;
    const joined = state.promptDoc.blocks.join('\n\n---\n\n');
    state.promptDoc.content = joined;

    // Keep synced with any matching tab stored in session
    const syncedTab = state.tabs.find(t => normPath(t.path) === normPath(state.promptDoc.path));
    if (syncedTab) syncedTab.content = joined;

    try {
      if (state.promptDoc.type === 'external') {
        await api('/api/external/save', {
          method: 'POST',
          body: JSON.stringify({ path: state.promptDoc.path, content: joined })
        });
      } else {
        await api('/api/note', {
          method: 'POST',
          body: JSON.stringify({ path: state.promptDoc.path, content: joined })
        });
        refreshFileListQuiet();
      }
      if (!silent) setSaveIndicator('Tersimpan', 'saved');
    } catch (err) {
      setSaveIndicator('Gagal simpan!', 'error');
      showToast('Gagal menyimpan kartu prompt: ' + err.message);
    }
  }

  async function attachPromptFileDialog() {
    try {
      const data = await api('/api/pick-file', { method: 'POST' });
      if (!data || !Array.isArray(data.paths) || !data.paths.length) return;
      const picked = data.paths[0];
      const normBase = normPath(state.notesDir);
      const normPicked = normPath(picked);
      if (normBase && normPicked.startsWith(normBase + '/')) {
        const rel = String(picked).replace(/\\/g, '/').slice(normBase.length + 1);
        const note = await api(`/api/note?path=${encodeURIComponent(rel)}`);
        await setPromptDocFromData('file', note.path, note.name, note.content, true);
      } else {
        const ext = await api('/api/external/open', {
          method: 'POST',
          body: JSON.stringify({ path: picked })
        });
        await setPromptDocFromData('external', ext.path, ext.name, ext.content, true);
      }
      if (state.layout.rightCollapsed) {
        state.layout.rightCollapsed = false;
        applyLayout();
        saveLayout();
      }
      showToast(`Kartu prompt terhubung ke ${state.promptDoc.name}`);
    } catch (err) {
      showToast('Gagal membuka file prompt: ' + err.message);
    }
  }

  function renderPromptCards(focusIdx = -1) {
    if (!el.promptCards) return;
    const doc = state.promptDoc;
    const blocks = doc.blocks || [];

    if (el.promptCountBadge) {
      el.promptCountBadge.textContent = doc.path ? `${blocks.length} kartu` : 'Belum terhubung';
    }
    if (el.btnAttachPromptFile) {
      el.btnAttachPromptFile.textContent = doc.path ? 'Ganti file' : 'Pilih file';
    }

    el.promptCards.innerHTML = '';

    if (!doc.path) {
      const empty = document.createElement('div');
      empty.className = 'prompt-empty-card';
      empty.innerHTML = '<span>Belum ada file <strong>prth.txt</strong> yang terhubung. Pilih file prompt lokal untuk langsung tampil di sini.</span>';
      const btn = document.createElement('button');
      btn.className = 'pill-action-btn';
      btn.textContent = 'Pilih prth.txt';
      btn.addEventListener('click', attachPromptFileDialog);
      empty.appendChild(btn);
      el.promptCards.appendChild(empty);
      return;
    }

    if (!blocks.length) {
      const empty = document.createElement('div');
      empty.className = 'prompt-empty-card';
      empty.innerHTML = '<span>Belum ada kartu prompt. Klik <strong>Tambah</strong> di kanan atas untuk membuat kartu pertama.</span>';
      el.promptCards.appendChild(empty);
      return;
    }

    blocks.forEach((block, idx) => {
      const isEditing = doc.editingIdx === idx;
      const meta = extractPromptMeta(block, idx);

      const card = document.createElement('div');
      card.className = 'prompt-card' + (isEditing ? ' editing' : '');
      card.dataset.cardIdx = String(idx);

      const head = document.createElement('div');
      head.className = 'prompt-card-head';

      const title = document.createElement('div');
      title.className = 'prompt-card-title';
      title.textContent = meta.title;
      head.appendChild(title);

      const tag = document.createElement('span');
      tag.className = 'prompt-card-tag';
      tag.textContent = meta.tag;
      head.appendChild(tag);

      card.appendChild(head);

      let textarea = null;
      if (isEditing) {
        textarea = document.createElement('textarea');
        textarea.className = 'prompt-card-editor';
        textarea.spellcheck = false;
        textarea.placeholder = 'Tulis isi kartu prompt... otomatis tersimpan ke prth.txt';
        textarea.value = block;
        textarea.addEventListener('input', () => {
          doc.blocks[idx] = textarea.value;
          const updatedMeta = extractPromptMeta(textarea.value, idx);
          title.textContent = updatedMeta.title;
          tag.textContent = updatedMeta.tag;
          schedulePromptSave();
        });
        textarea.addEventListener('keydown', e => {
          if (e.key === 'Tab') {
            e.preventDefault();
            if (!document.execCommand || !document.execCommand('insertText', false, '    ')) {
              const s = textarea.selectionStart;
              const end = textarea.selectionEnd;
              textarea.value = textarea.value.slice(0, s) + '    ' + textarea.value.slice(end);
              textarea.selectionStart = textarea.selectionEnd = s + 4;
              textarea.dispatchEvent(new Event('input'));
            }
          } else if (e.key === 'Escape' && !isFindOpen()) {
            e.stopPropagation();
            doc.editingIdx = -1;
            savePromptDocNow(false);
            renderPromptCards();
          }
        });
        card.appendChild(textarea);
      } else {
        const preview = document.createElement('div');
        preview.className = 'prompt-card-preview';
        preview.textContent = meta.preview || '(Kartu kosong)';
        card.appendChild(preview);
      }

      const actions = document.createElement('div');
      actions.className = 'prompt-card-actions';

      const btnGroup = document.createElement('div');
      btnGroup.className = 'prompt-card-btn-group';

      const copyBtn = document.createElement('button');
      copyBtn.className = 'card-btn';
      copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
      copyBtn.addEventListener('click', async () => {
        const valueToCopy = isEditing && textarea ? textarea.value : doc.blocks[idx];
        try {
          await navigator.clipboard.writeText(valueToCopy);
          copyBtn.classList.add('copied');
          copyBtn.innerHTML = `${ICONS.check}<span>Tersalin</span>`;
          showToast(`Kartu "${meta.title}" tersalin`);
          setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.innerHTML = `${ICONS.copy}<span>Copy</span>`;
          }, 1400);
        } catch {
          showToast('Gagal menyalin ke clipboard');
        }
      });
      btnGroup.appendChild(copyBtn);

      const editBtn = document.createElement('button');
      editBtn.className = 'card-btn' + (isEditing ? ' editing-active' : '');
      editBtn.innerHTML = isEditing ? `${ICONS.check}<span>Selesai</span>` : `${ICONS.edit}<span>Edit</span>`;
      editBtn.addEventListener('click', () => {
        if (isEditing) {
          doc.editingIdx = -1;
          savePromptDocNow(false);
          renderPromptCards();
        } else {
          doc.editingIdx = idx;
          renderPromptCards(idx);
        }
      });
      btnGroup.appendChild(editBtn);

      actions.appendChild(btnGroup);

      const delBtn = document.createElement('button');
      delBtn.className = 'card-del-btn';
      delBtn.title = `Hapus kartu #${idx + 1}`;
      delBtn.setAttribute('aria-label', `Hapus kartu #${idx + 1}`);
      delBtn.innerHTML = ICONS.trash;
      delBtn.addEventListener('click', () => {
        const curText = isEditing && textarea ? textarea.value : doc.blocks[idx];
        if (curText.trim() && !confirm(`Hapus kartu prompt "${meta.title}"?`)) return;
        doc.blocks.splice(idx, 1);
        if (doc.editingIdx === idx) doc.editingIdx = -1;
        else if (doc.editingIdx > idx) doc.editingIdx -= 1;
        savePromptDocNow(false);
        renderPromptCards();
        showToast('Kartu prompt dihapus');
      });
      actions.appendChild(delBtn);

      card.appendChild(actions);
      el.promptCards.appendChild(card);

      if (idx === focusIdx && textarea) {
        setTimeout(() => {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          textarea.focus();
          textarea.setSelectionRange(textarea.value.length, textarea.value.length);
        }, 20);
      }
    });
  }

  async function addNewPromptCard() {
    if (!state.promptDoc.path) {
      await attachPromptFileDialog();
      return;
    }
    if (state.layout.rightCollapsed) {
      state.layout.rightCollapsed = false;
      applyLayout();
      saveLayout();
    }
    state.promptDoc.blocks.push('');
    const newIdx = state.promptDoc.blocks.length - 1;
    state.promptDoc.editingIdx = newIdx;
    await savePromptDocNow(true);
    renderPromptCards(newIdx);
  }

  // ===========================
  // Tabs & Sidebar Rendering
  // ===========================
  function reorderTabs(dragId, targetId, insertAfter) {
    if (!dragId || !targetId || dragId === targetId) return;
    const fromIdx = state.tabs.findIndex(t => t.id === dragId);
    const toIdx = state.tabs.findIndex(t => t.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = state.tabs.splice(fromIdx, 1);
    let destIdx = state.tabs.findIndex(t => t.id === targetId);
    if (insertAfter) destIdx += 1;
    state.tabs.splice(destIdx, 0, moved);
    renderTabs();
    scheduleSessionSave();
  }

  function renderTabs() {
    el.tabsContainer.innerHTML = '';
    const activeTab = getActiveTab();
    for (const tab of state.tabs) {
      if (isPromptTab(tab)) continue; // prth.txt tampil di Panel Kanan

      const btn = document.createElement('div');
      btn.className = 'tab-item' + (activeTab && tab.id === activeTab.id ? ' active' : '');
      btn.draggable = true;
      btn.dataset.tabId = tab.id;
      btn.title = (tab.type === 'file' || tab.type === 'external') ? tab.path : 'Coretan belum disimpan (auto-save aktif)';

      if (tab.type === 'draft') {
        const dot = document.createElement('span');
        dot.className = 'tab-draft-dot';
        btn.appendChild(dot);
      }

      const title = document.createElement('span');
      title.className = 'tab-title';
      title.textContent = inferTabTitle(tab);
      btn.appendChild(title);

      const close = document.createElement('button');
      close.className = 'tab-close';
      close.textContent = '×';
      close.title = 'Tutup tab';
      close.addEventListener('click', e => {
        e.stopPropagation();
        closeTab(tab.id);
      });
      btn.appendChild(close);

      btn.addEventListener('click', () => switchTab(tab.id));

      btn.addEventListener('dragstart', e => {
        state.dragTabId = tab.id;
        btn.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', tab.id);
        }
      });
      btn.addEventListener('dragover', e => {
        if (!state.dragTabId || state.dragTabId === tab.id) return;
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        const rect = btn.getBoundingClientRect();
        const isAfter = (e.clientX - rect.left) > rect.width / 2;
        btn.classList.toggle('drag-over-left', !isAfter);
        btn.classList.toggle('drag-over-right', isAfter);
      });
      btn.addEventListener('dragleave', () => {
        btn.classList.remove('drag-over-left', 'drag-over-right');
      });
      btn.addEventListener('drop', e => {
        if (!state.dragTabId || state.dragTabId === tab.id) return;
        e.preventDefault();
        const rect = btn.getBoundingClientRect();
        const isAfter = (e.clientX - rect.left) > rect.width / 2;
        btn.classList.remove('drag-over-left', 'drag-over-right');
        reorderTabs(state.dragTabId, tab.id, isAfter);
      });
      btn.addEventListener('dragend', () => {
        state.dragTabId = null;
        el.tabsContainer.querySelectorAll('.tab-item').forEach(n => {
          n.classList.remove('dragging', 'drag-over-left', 'drag-over-right');
        });
      });

      el.tabsContainer.appendChild(btn);
    }
  }

  function renderFolderFilters() {
    el.folderFilters.innerHTML = '';
    if (!state.folders.length) {
      el.folderFilters.classList.add('hidden');
      return;
    }
    el.folderFilters.classList.remove('hidden');
    const allChip = document.createElement('button');
    allChip.className = 'folder-chip' + (state.activeFolderFilter === 'ALL' ? ' active' : '');
    allChip.textContent = `Semua (${state.files.length})`;
    allChip.addEventListener('click', () => {
      state.activeFolderFilter = 'ALL';
      renderFolderFilters();
      renderFileList();
    });
    el.folderFilters.appendChild(allChip);

    for (const folder of state.folders) {
      const count = state.files.filter(f => f.folder === folder).length;
      const chip = document.createElement('button');
      chip.className = 'folder-chip' + (state.activeFolderFilter === folder ? ' active' : '');
      chip.textContent = `${folder} (${count})`;
      chip.addEventListener('click', () => {
        state.activeFolderFilter = folder;
        renderFolderFilters();
        renderFileList();
      });
      el.folderFilters.appendChild(chip);
    }
  }

  function renderFileList() {
    el.fileList.innerHTML = '';
    const activeTab = getActiveTab();
    const list = state.searchResults !== null
      ? state.searchResults
      : state.files.filter(f => state.activeFolderFilter === 'ALL' || f.folder === state.activeFolderFilter);

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-list';
      empty.textContent = state.searchResults !== null
        ? 'Tidak ada naskah yang cocok.'
        : 'Folder masih kosong. Klik tombol + di atas untuk mulai menulis.';
      el.fileList.appendChild(empty);
      return;
    }

    for (const f of list) {
      const item = document.createElement('div');
      const isPromptItem = isPromptFileName(f.name);
      const isPromptMounted = isPromptItem && state.promptDoc.type === 'file' && normPath(state.promptDoc.path) === normPath(f.path) && !state.layout.rightCollapsed;
      const isActive = !isPromptItem && activeTab && activeTab.type === 'file' && normPath(activeTab.path) === normPath(f.path);

      item.className = 'file-item' + (isActive ? ' active' : (isPromptMounted ? ' prompt-mounted' : ''));

      const top = document.createElement('div');
      top.className = 'file-item-top';

      const icon = document.createElement('span');
      icon.className = 'file-item-icon';
      icon.innerHTML = ICONS.file;
      top.appendChild(icon);

      const name = document.createElement('div');
      name.className = 'file-item-name';
      name.textContent = f.name;
      top.appendChild(name);

      const actions = document.createElement('div');
      actions.className = 'file-item-actions';

      const btnRen = document.createElement('button');
      btnRen.className = 'file-act-btn';
      btnRen.innerHTML = ICONS.edit;
      btnRen.title = 'Rename / Pindah folder';
      btnRen.addEventListener('click', e => {
        e.stopPropagation();
        openModal('rename', f.path, f.folder, f.name);
      });

      const btnDel = document.createElement('button');
      btnDel.className = 'file-act-btn del';
      btnDel.innerHTML = ICONS.trash;
      btnDel.title = 'Hapus file';
      btnDel.addEventListener('click', e => {
        e.stopPropagation();
        deleteFile(f.path);
      });

      actions.appendChild(btnRen);
      actions.appendChild(btnDel);
      top.appendChild(actions);
      item.appendChild(top);

      const meta = document.createElement('div');
      meta.className = 'file-item-meta';
      const extMatch = f.name.match(/\.([a-zA-Z0-9]+)$/);
      if (extMatch && extMatch[1].toLowerCase() !== 'txt') {
        const extTag = document.createElement('span');
        extTag.className = 'file-ext-tag';
        extTag.textContent = extMatch[1].toUpperCase();
        meta.appendChild(extTag);
      }
      if (f.folder) {
        const tag = document.createElement('span');
        tag.className = 'file-folder-tag';
        tag.textContent = f.folder;
        meta.appendChild(tag);
      }
      const estMin = formatDuration(Math.round((f.words / state.settings.wpm) * 60));
      const info = document.createElement('span');
      info.textContent = `${f.words} kata · ~${estMin}`;
      meta.appendChild(info);
      item.appendChild(meta);

      const previewText = f.snippet || f.preview;
      if (previewText) {
        const prev = document.createElement('div');
        prev.className = 'file-item-preview';
        prev.textContent = previewText;
        item.appendChild(prev);
      }

      item.addEventListener('click', () => {
        if (isPromptItem) {
          openPromptFileInRightPanel(f.path);
        } else {
          openFileInTab(f.path);
        }
      });
      el.fileList.appendChild(item);
    }
  }

  async function openPromptFileInRightPanel(relPath) {
    try {
      const data = await api(`/api/note?path=${encodeURIComponent(relPath)}`);
      await setPromptDocFromData('file', data.path, data.name, data.content, true);
      if (state.layout.rightCollapsed) {
        state.layout.rightCollapsed = false;
        applyLayout();
        saveLayout();
      }
      renderFileList();
    } catch (err) {
      showToast('Gagal membuka prth.txt: ' + err.message);
    }
  }

  function updateToolbarForTab() {
    const tab = getActiveTab();
    if (!tab) return;
    if (el.topActiveTitle) el.topActiveTitle.textContent = inferTabTitle(tab);
    updateBreadcrumb(tab);
    updateDocSheetTitles(tab);

    if (tab.type === 'external') {
      el.saveAsLabel.textContent = 'Salinan';
      el.btnSaveAs.classList.remove('primary-btn');
      el.btnRenameFile.classList.add('hidden');
      el.filePathBadge.textContent = tab.path;
      setSaveIndicator('Tersimpan di file asli', 'saved');
    } else if (tab.type === 'file') {
      el.saveAsLabel.textContent = 'Salinan';
      el.btnSaveAs.classList.remove('primary-btn');
      el.btnRenameFile.classList.remove('hidden');
      el.filePathBadge.textContent = tab.path;
      setSaveIndicator('Tersimpan di PC', 'saved');
    } else {
      el.saveAsLabel.textContent = `Simpan`;
      el.btnSaveAs.classList.add('primary-btn');
      el.btnRenameFile.classList.add('hidden');
      el.filePathBadge.textContent = 'Coretan Tanpa Judul (auto-save)';
      setSaveIndicator('Tersimpan otomatis', 'saved');
    }
    const modeObj = TARGET_MODES.find(m => m.id === (tab.targetMode || 'free')) || TARGET_MODES[0];
    el.btnTargetMode.textContent = modeObj.label;
  }

  function updateStatsAndOutline() {
    const tab = getActiveTab();
    if (!tab) return;
    const text = tab.content || '';

    const fullStats = calcVoStats(text);
    const metaSummary = `${formatWords(fullStats.words)} · Estimasi VO ~${formatDurationLong(fullStats.seconds)}`;
    if (el.readFooterSummary) {
      el.readFooterSummary.textContent = metaSummary;
    }
    if (el.readPageMeta) {
      el.readPageMeta.textContent = metaSummary;
    }

    let targetText = text;
    let isSelection = false;
    if (state.viewMode === 'write' && el.editor.selectionEnd > el.editor.selectionStart) {
      targetText = text.slice(el.editor.selectionStart, el.editor.selectionEnd);
      isSelection = true;
    }

    const stats = calcVoStats(targetText);
    el.selectionTag.classList.toggle('hidden', !isSelection);
    el.statWords.textContent = formatWords(stats.words);
    el.statPauses.textContent = `${stats.pauses} jeda`;
    el.statDuration.textContent = `Estimasi VO ~${formatDurationLong(stats.seconds)}`;

    const mode = tab.targetMode || 'free';
    if (mode === 'shorts') {
      el.shortsMeter.classList.remove('hidden');
      const pct = Math.min(100, Math.round((stats.seconds / 60) * 100));
      el.shortsFill.style.width = `${pct}%`;
      el.shortsBadge.className = 'shorts-badge';
      if (stats.seconds <= 54) {
        el.shortsFill.style.background = 'var(--green)';
        el.shortsBadge.classList.add('shorts-ok');
        el.shortsBadge.textContent = `Aman (${60 - stats.seconds}d sisa)`;
      } else if (stats.seconds <= 60) {
        el.shortsFill.style.background = 'var(--amber)';
        el.shortsBadge.classList.add('shorts-warn');
        el.shortsBadge.textContent = `Mepet (${stats.seconds}/60d)`;
      } else {
        el.shortsFill.style.background = 'var(--red)';
        el.shortsBadge.classList.add('shorts-over');
        el.shortsBadge.textContent = `Lewat +${stats.seconds - 60}d`;
      }
    } else if (mode === 'kepikiran') {
      el.shortsMeter.classList.remove('hidden');
      const pct = Math.min(100, Math.round((stats.seconds / 480) * 100));
      el.shortsFill.style.width = `${pct}%`;
      el.shortsBadge.className = 'shorts-badge';
      if (stats.seconds < 180) {
        el.shortsFill.style.background = 'var(--accent)';
        el.shortsBadge.textContent = '< 3 mnt';
      } else if (stats.seconds <= 480) {
        el.shortsFill.style.background = 'var(--green)';
        el.shortsBadge.classList.add('shorts-ok');
        el.shortsBadge.textContent = 'Pas 3–8 mnt';
      } else {
        el.shortsFill.style.background = 'var(--amber)';
        el.shortsBadge.classList.add('shorts-warn');
        el.shortsBadge.textContent = '> 8 mnt';
      }
    } else {
      el.shortsMeter.classList.add('hidden');
    }

    renderOutlineStrip(text);
  }

  function renderOutlineStrip(text) {
    const lines = text.split(/\r?\n/);
    const sections = [];
    let charOffset = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^BAGIAN\s+\d+/i.test(line.trim())) {
        sections.push({ title: line.trim(), lineIdx: i, charOffset });
      }
      charOffset += line.length + 1;
    }

    if (!sections.length) {
      if (state.lastOutlineKey !== '') {
        state.lastOutlineKey = '';
        el.outlineStrip.classList.add('hidden');
        el.outlineStrip.innerHTML = '';
      }
      return;
    }

    const items = [];
    for (let i = 0; i < sections.length; i++) {
      const cur = sections[i];
      const nextOffset = i + 1 < sections.length ? sections[i + 1].charOffset : text.length;
      const st = calcVoStats(text.slice(cur.charOffset, nextOffset));
      items.push({ ...cur, dur: formatDuration(st.seconds) });
    }
    const outlineKey = items.map(it => `${it.title}|${it.dur}|${it.charOffset}`).join('||');
    if (outlineKey === state.lastOutlineKey) return;
    state.lastOutlineKey = outlineKey;

    el.outlineStrip.classList.remove('hidden');
    el.outlineStrip.innerHTML = '';

    for (const cur of items) {
      const pill = document.createElement('button');
      pill.className = 'outline-pill';
      const shortTitle = cur.title.length > 34 ? cur.title.slice(0, 34) + '…' : cur.title;
      pill.innerHTML = `<strong>${escapeHtml(shortTitle)}</strong><span>${cur.dur}</span>`;
      pill.addEventListener('click', () => {
        if (state.viewMode !== 'write') setViewMode('write');
        el.editor.focus();
        el.editor.setSelectionRange(cur.charOffset, cur.charOffset + cur.title.length);
        const lineHeight = state.settings.fontSize * 1.65;
        el.writeView.scrollTop = Math.max(0, cur.lineIdx * lineHeight + 50);
      });
      el.outlineStrip.appendChild(pill);
    }
  }

  // ===========================
  // View Modes: Edit & Clean Read Mode
  // ===========================
  function updateReadProgress() {
    if (!el.readProgressFill || !el.readView || state.viewMode !== 'read') return;
    const maxScroll = Math.max(0, el.readView.scrollHeight - el.readView.clientHeight);
    if (maxScroll <= 0) {
      el.readProgressFill.style.width = '0%';
      return;
    }
    const pct = clamp((el.readView.scrollTop / maxScroll) * 100, 0, 100);
    el.readProgressFill.style.width = `${pct.toFixed(2)}%`;
  }

  function setViewMode(mode) {
    const next = mode === 'read' ? 'read' : 'write';
    state.viewMode = next;

    document.querySelectorAll('.mode-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === next);
    });

    el.app.classList.toggle('mode-reading', next === 'read');
    el.writeView.classList.toggle('hidden', next !== 'write');
    el.readView.classList.toggle('hidden', next !== 'read');

    if (next === 'read') {
      closeFindBar({ restoreFocus: false });
      renderReadView();
      updateStatsAndOutline();
      el.readView.scrollTop = 0;
      requestAnimationFrame(updateReadProgress);
    } else {
      applyLayout();
      autoResizeEditor();
      if (isFindOpen()) runFind({ scroll: false });
      else el.editor.focus();
    }
  }

  function renderReadView() {
    const tab = getActiveTab();
    const raw = (tab && tab.content) || '';
    el.readContent.innerHTML = '';
    el.readContent.style.fontSize = `${state.layout.readFontSize}px`;

    if (!raw.trim()) {
      const empty = document.createElement('div');
      empty.className = 'read-empty';
      empty.textContent = 'Naskah masih kosong. Kembali ke mode Edit untuk mulai menulis.';
      el.readContent.appendChild(empty);
      return;
    }

    const blocks = raw.split(/\r?\n\s*\r?\n+/);
    for (const block of blocks) {
      const cleaned = block.replace(/^\r?\n+|\r?\n+$/g, '');
      if (!cleaned.trim()) continue;

      const trimmed = cleaned.trim();
      const p = document.createElement('p');
      p.className = 'read-paragraph';

      if (/^\[[^\]]+\]$/.test(trimmed)) {
        if (/(pause|musik|bgm|sfx|jeda|cut|fade)/i.test(trimmed)) {
          p.classList.add('read-cue-muted');
        } else {
          p.classList.add('read-cue');
        }
      } else if (/^BAGIAN\s+\d+/i.test(trimmed) && !trimmed.includes('\n')) {
        p.classList.add('read-section');
      }

      p.textContent = cleaned;
      el.readContent.appendChild(p);
    }
  }

  // ===========================
  // Tab Operations
  // ===========================
  async function createNewDraftTab(initialContent = '', targetMode = 'free', suggestedName = null) {
    await flushActiveSave();
    const tab = {
      id: genId('draft'),
      type: 'draft',
      path: null,
      name: null,
      suggestedName: suggestedName || null,
      content: initialContent,
      targetMode
    };
    state.tabs.push(tab);
    state.activeTabId = tab.id;
    await saveTabContent(tab, true);
    applyActiveTabToEditor();
    renderTabs();
    renderFileList();
    scheduleSessionSave();
    if (state.viewMode !== 'write') setViewMode('write');
    el.editor.focus();
  }

  async function openExternalFile(absPath) {
    const normAbs = normPath(absPath);
    const normBase = normPath(state.notesDir);

    if (isPromptFileName(absPath)) {
      try {
        if (normBase && normAbs.startsWith(normBase + '/')) {
          const rel = String(absPath).replace(/\\/g, '/').slice(normBase.length + 1);
          await openPromptFileInRightPanel(rel);
        } else {
          const data = await api('/api/external/open', {
            method: 'POST',
            body: JSON.stringify({ path: absPath })
          });
          await setPromptDocFromData('external', data.path, data.name, data.content, true);
          if (state.layout.rightCollapsed) {
            state.layout.rightCollapsed = false;
            applyLayout();
            saveLayout();
          }
          showToast(`Kartu prompt dibuka: ${data.name}`);
        }
      } catch (err) {
        showToast('Gagal membuka prth.txt: ' + err.message);
      }
      return;
    }

    if (normBase && normAbs.startsWith(normBase + '/')) {
      const rel = String(absPath).replace(/\\/g, '/').slice(normBase.length + 1);
      if (rel) {
        await openFileInTab(rel);
        return;
      }
    }

    const existing = state.tabs.find(t => t.type === 'external' && normPath(t.path) === normAbs);
    if (existing) {
      await switchTab(existing.id);
      return;
    }
    await flushActiveSave();
    try {
      const data = await api('/api/external/open', {
        method: 'POST',
        body: JSON.stringify({ path: absPath })
      });
      const tab = {
        id: genId('ext'),
        type: 'external',
        path: data.path,
        name: data.name,
        content: data.content,
        targetMode: detectTargetFromName(data.name)
      };
      state.tabs.push(tab);
      state.activeTabId = tab.id;
      applyActiveTabToEditor();
      renderTabs();
      scheduleSessionSave();
      showToast(`Dibuka: ${data.name}`);
    } catch (err) {
      showToast('Gagal membuka file: ' + err.message);
    }
  }

  async function openFileInTab(relPath) {
    if (isPromptFileName(relPath)) {
      await openPromptFileInRightPanel(relPath);
      return;
    }
    const existing = state.tabs.find(t => t.type === 'file' && normPath(t.path) === normPath(relPath));
    if (existing) {
      await switchTab(existing.id);
      return;
    }
    await flushActiveSave();
    try {
      const data = await api(`/api/note?path=${encodeURIComponent(relPath)}`);
      const tab = {
        id: genId('file'),
        type: 'file',
        path: data.path,
        name: data.name,
        content: data.content,
        targetMode: detectTargetFromName(data.name)
      };
      state.tabs.push(tab);
      state.activeTabId = tab.id;
      applyActiveTabToEditor();
      renderTabs();
      renderFileList();
      scheduleSessionSave();
    } catch (err) {
      showToast('Gagal membuka file: ' + err.message);
    }
  }

  async function switchTab(tabId) {
    const target = state.tabs.find(t => t.id === tabId);
    if (!target) return;
    if (isPromptTab(target)) {
      if (state.layout.rightCollapsed) {
        state.layout.rightCollapsed = false;
        applyLayout();
        saveLayout();
      }
      return;
    }
    await flushActiveSave();
    state.activeTabId = tabId;
    applyActiveTabToEditor();
    renderTabs();
    renderFileList();
    scheduleSessionSave();
  }

  async function closeTab(tabId) {
    const idx = state.tabs.findIndex(t => t.id === tabId);
    if (idx === -1) return;
    const tab = state.tabs[idx];

    if (tab.type === 'draft' && (tab.content || '').trim().length > 0) {
      const ok = confirm(`Tutup coretan "${inferTabTitle(tab)}"? Isi coretan yang belum disimpan ke folder akan dihapus.`);
      if (!ok) return;
    }

    if (tab.type === 'draft') {
      if (tab.id === state.activeTabId && state.saveTimer) {
        clearTimeout(state.saveTimer);
        state.saveTimer = null;
      }
      await api(`/api/draft?id=${encodeURIComponent(tab.id)}`, { method: 'DELETE' }).catch(() => {});
    } else if (tab.id === state.activeTabId && state.saveTimer) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
      await saveTabContent(tab, true);
    }

    state.tabs.splice(idx, 1);
    const remainingNormal = state.tabs.filter(t => !isPromptTab(t));
    if (!remainingNormal.length) {
      await createNewDraftTab();
      return;
    }

    if (state.activeTabId === tabId) {
      state.activeTabId = remainingNormal[Math.min(idx, remainingNormal.length - 1)].id;
    }

    applyActiveTabToEditor();
    renderTabs();
    renderFileList();
    scheduleSessionSave();
  }

  function applyActiveTabToEditor() {
    const tab = getActiveTab();
    if (!tab) return;
    if (state.activeTabId !== tab.id) state.activeTabId = tab.id;
    el.editor.value = tab.content || '';
    updateToolbarForTab();
    updateStatsAndOutline();
    autoResizeEditor();
    if (state.viewMode === 'read') {
      renderReadView();
    }
    if (isFindOpen()) {
      runFind({ scroll: false });
    }
  }

  // ===========================
  // Modal: Save As / Rename
  // ===========================
  function openModal(mode, targetPath = null, defaultFolder = '', defaultName = '') {
    state.modalMode = mode;
    state.modalTargetPath = targetPath;
    el.modalTitle.textContent = mode === 'rename' ? 'Rename / Pindah Folder' : `Simpan ke ${state.notesLabel}`;

    el.modalFolder.innerHTML = '';
    const rootOpt = document.createElement('option');
    rootOpt.value = '';
    rootOpt.textContent = `${state.notesLabel} (Langsung)`;
    if (!defaultFolder) rootOpt.selected = true;
    el.modalFolder.appendChild(rootOpt);
    for (const f of state.folders) {
      const opt = document.createElement('option');
      opt.value = f;
      opt.textContent = f;
      if (f === defaultFolder) opt.selected = true;
      el.modalFolder.appendChild(opt);
    }

    el.modalFilename.value = defaultName;
    el.modalBackdrop.classList.remove('hidden');
    setTimeout(() => {
      el.modalFilename.focus();
      el.modalFilename.select();
    }, 20);
  }

  function closeModal() {
    el.modalBackdrop.classList.add('hidden');
    state.modalMode = null;
    state.modalTargetPath = null;
  }

  async function confirmModal() {
    const folder = el.modalFolder.value;
    const rawName = el.modalFilename.value.trim();
    if (!rawName) {
      showToast('Isi nama file dulu');
      return;
    }

    try {
      if (state.modalMode === 'saveAs') {
        const tab = getActiveTab();
        if (!tab) return;
        const oldDraftId = tab.type === 'draft' ? tab.id : null;
        const res = await api('/api/note', {
          method: 'POST',
          body: JSON.stringify({ folder, name: rawName, content: tab.content })
        });
        tab.type = 'file';
        tab.path = res.path;
        tab.name = res.name;
        if (tab.targetMode === 'free') {
          tab.targetMode = detectTargetFromName(res.name);
        }
        if (oldDraftId) {
          await api(`/api/draft?id=${encodeURIComponent(oldDraftId)}`, { method: 'DELETE' }).catch(() => {});
        }
        await loadNotesIndex();
        updateToolbarForTab();
        updateStatsAndOutline();
        renderTabs();
        scheduleSessionSave();
        showToast(`Disimpan ke ${res.path}`);
      } else if (state.modalMode === 'rename') {
        const res = await api('/api/note/rename', {
          method: 'POST',
          body: JSON.stringify({
            oldPath: state.modalTargetPath,
            newFolder: folder,
            newName: rawName
          })
        });
        const openTab = state.tabs.find(t => t.type === 'file' && normPath(t.path) === normPath(state.modalTargetPath));
        if (openTab) {
          openTab.path = res.path;
          openTab.name = res.name;
        }
        if (state.promptDoc.type === 'file' && normPath(state.promptDoc.path) === normPath(state.modalTargetPath)) {
          state.promptDoc.path = res.path;
          state.promptDoc.name = res.name;
          rememberPromptPath('file', res.path);
          if (el.promptSourceLabel) el.promptSourceLabel.textContent = res.name;
        }
        await loadNotesIndex();
        updateToolbarForTab();
        renderTabs();
        scheduleSessionSave();
        showToast(`Diubah jadi ${res.path}`);
      }
      closeModal();
    } catch (err) {
      showToast(err.message);
    }
  }

  async function deleteFile(relPath) {
    if (!confirm(`Hapus file "${relPath}" secara permanen?`)) return;
    try {
      await api(`/api/note?path=${encodeURIComponent(relPath)}`, { method: 'DELETE' });
      const openTab = state.tabs.find(t => t.type === 'file' && normPath(t.path) === normPath(relPath));
      if (openTab) {
        if (isPromptTab(openTab)) {
          state.tabs = state.tabs.filter(t => t.id !== openTab.id);
        } else {
          openTab.type = 'draft';
          openTab.path = null;
          openTab.name = null;
          await saveTabContent(openTab, true);
        }
      }
      if (state.promptDoc.type === 'file' && normPath(state.promptDoc.path) === normPath(relPath)) {
        state.promptDoc = { type: null, path: null, name: 'prth.txt', content: '', blocks: [], editingIdx: -1 };
        renderPromptCards();
      }
      await loadNotesIndex();
      renderTabs();
      updateToolbarForTab();
      scheduleSessionSave();
      showToast('File dihapus');
    } catch (err) {
      showToast('Gagal hapus: ' + err.message);
    }
  }

  // ===========================
  // Floating Find & Replace
  // ===========================
  function isFindOpen() {
    return !el.findBar.classList.contains('hidden');
  }

  function syncBackdropMetrics() {
    if (!el.editorBackdrop || el.editorBackdrop.classList.contains('hidden')) return;
    el.editorBackdrop.style.fontSize = `${state.settings.fontSize}px`;
  }

  function clearFindHighlights() {
    if (el.editorBackdrop) {
      el.editorBackdrop.classList.add('hidden');
      el.editorBackdrop.innerHTML = '';
    }
    if (el.promptCards) {
      el.promptCards.querySelectorAll('.prompt-card').forEach(c => {
        c.classList.remove('find-hit', 'find-active');
      });
    }
  }

  function openFindBar({ focusReplace = false } = {}) {
    if (state.viewMode === 'read') {
      setViewMode('write');
    }
    el.findBar.classList.remove('hidden');
    el.btnToggleFind.classList.add('active');

    if (el.editor.selectionEnd > el.editor.selectionStart) {
      const sel = el.editor.value.slice(el.editor.selectionStart, el.editor.selectionEnd);
      if (sel && !sel.includes('\n') && sel.length <= 120) {
        el.findInput.value = sel;
      }
    }

    if (focusReplace) {
      el.replaceInput.focus();
      el.replaceInput.select();
    } else {
      el.findInput.focus();
      el.findInput.select();
    }
    runFind({ scroll: true });
  }

  function closeFindBar({ restoreFocus = true } = {}) {
    el.findBar.classList.add('hidden');
    el.btnToggleFind.classList.remove('active');
    state.findMatches = [];
    state.findIndex = -1;
    el.findCount.textContent = '0/0';
    el.findCount.classList.remove('no-match');
    clearFindHighlights();
    if (restoreFocus && state.viewMode === 'write') {
      el.editor.focus();
    }
  }

  function renderFindHighlights() {
    const q = el.findInput.value;
    if (!isFindOpen() || !q) {
      clearFindHighlights();
      return;
    }

    // Highlight matching prompt cards subtly in right panel when visible
    if (!state.layout.rightCollapsed && el.promptCards) {
      const needle = state.findCaseSensitive ? q : q.toLowerCase();
      el.promptCards.querySelectorAll('.prompt-card').forEach((card, idx) => {
        const block = state.promptDoc.blocks[idx] || '';
        const hay = state.findCaseSensitive ? block : block.toLowerCase();
        card.classList.toggle('find-hit', hay.includes(needle));
        card.classList.remove('find-active');
      });
    }

    if (!state.findMatches.length || state.viewMode !== 'write' || !el.editorBackdrop) {
      if (el.editorBackdrop) {
        el.editorBackdrop.classList.add('hidden');
        el.editorBackdrop.innerHTML = '';
      }
      return;
    }

    const text = el.editor.value;
    const qLen = q.length;
    let html = '';
    let last = 0;
    for (let i = 0; i < state.findMatches.length; i++) {
      const m = state.findMatches[i];
      if (m.start > last) html += escapeHtml(text.slice(last, m.start));
      const cls = i === state.findIndex ? 'find-mark active' : 'find-mark';
      html += `<mark class="${cls}">${escapeHtml(text.slice(m.start, m.start + qLen))}</mark>`;
      last = m.start + qLen;
    }
    if (last < text.length) html += escapeHtml(text.slice(last));
    if (text.endsWith('\n')) html += '\n';

    el.editorBackdrop.innerHTML = html;
    el.editorBackdrop.classList.remove('hidden');
    syncBackdropMetrics();
  }

  function scrollToActiveMatch() {
    if (!state.findMatches.length || state.findIndex < 0 || state.viewMode !== 'write' || !el.editorBackdrop) return;
    const mark = el.editorBackdrop.querySelector('.find-mark.active');
    if (mark && el.writeView) {
      const containerRect = el.writeView.getBoundingClientRect();
      const markRect = mark.getBoundingClientRect();
      const nextTop = el.writeView.scrollTop + (markRect.top - containerRect.top) - (el.writeView.clientHeight / 2) + (markRect.height / 2);
      el.writeView.scrollTop = Math.max(0, nextTop);
    }
  }

  function runFind({ preserveIndex = false, afterOffset = -1, scroll = true } = {}) {
    const q = el.findInput.value;
    const prevIdx = state.findIndex;
    state.findMatches = [];
    state.findIndex = -1;

    if (!q || !isFindOpen()) {
      el.findCount.textContent = '0/0';
      el.findCount.classList.remove('no-match');
      clearFindHighlights();
      return;
    }

    const needle = state.findCaseSensitive ? q : q.toLowerCase();
    const hay = state.findCaseSensitive ? el.editor.value : el.editor.value.toLowerCase();
    let pos = 0;
    while ((pos = hay.indexOf(needle, pos)) !== -1) {
      state.findMatches.push({ start: pos, end: pos + q.length });
      pos += needle.length;
    }

    const len = state.findMatches.length;
    if (!len) {
      el.findCount.textContent = '0/0';
      el.findCount.classList.add('no-match');
      renderFindHighlights();
      return;
    }

    el.findCount.classList.remove('no-match');
    if (afterOffset >= 0) {
      const nextIdx = state.findMatches.findIndex(m => m.start >= afterOffset);
      state.findIndex = nextIdx !== -1 ? nextIdx : 0;
    } else if (preserveIndex && prevIdx >= 0) {
      state.findIndex = Math.min(prevIdx, len - 1);
    } else {
      state.findIndex = 0;
    }

    el.findCount.textContent = `${state.findIndex + 1}/${len}`;
    renderFindHighlights();
    if (scroll) scrollToActiveMatch();
  }

  function jumpToMatch(idx) {
    if (!state.findMatches.length) {
      runFind({ scroll: true });
      return;
    }
    const len = state.findMatches.length;
    state.findIndex = ((idx % len) + len) % len;
    el.findCount.textContent = `${state.findIndex + 1}/${len}`;
    renderFindHighlights();
    scrollToActiveMatch();
  }

  function replaceOne() {
    const q = el.findInput.value;
    if (!q) return;
    if (!state.findMatches.length || state.findIndex < 0) {
      showToast('Tidak ada teks yang cocok');
      return;
    }
    const rep = el.replaceInput.value;
    const m = state.findMatches[state.findIndex];
    const curText = el.editor.value;
    const slice = curText.slice(m.start, m.end);
    const matchesSlice = state.findCaseSensitive
      ? slice === q
      : slice.toLowerCase() === q.toLowerCase();
    if (!matchesSlice) {
      runFind({ scroll: true });
      return;
    }

    const prevScroll = el.writeView ? el.writeView.scrollTop : 0;
    el.editor.value = curText.slice(0, m.start) + rep + curText.slice(m.end);
    autoResizeEditor();
    if (el.writeView) el.writeView.scrollTop = prevScroll;
    const tab = getActiveTab();
    if (tab) {
      tab.content = el.editor.value;
      updateActiveTabTitle();
      scheduleStatsUpdate();
      scheduleContentSave();
    }
    runFind({ afterOffset: m.start + rep.length, scroll: true });
  }

  function replaceAll() {
    const q = el.findInput.value;
    if (!q) return;
    const rep = el.replaceInput.value;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, state.findCaseSensitive ? 'g' : 'gi');
    const matches = el.editor.value.match(regex);
    const count = matches ? matches.length : 0;
    if (!count) {
      showToast('Tidak ada teks yang cocok');
      return;
    }
    const prevScroll = el.writeView ? el.writeView.scrollTop : 0;
    el.editor.value = el.editor.value.replace(regex, () => rep);
    autoResizeEditor();
    if (el.writeView) el.writeView.scrollTop = prevScroll;
    const tab = getActiveTab();
    if (tab) {
      tab.content = el.editor.value;
      updateActiveTabTitle();
      scheduleStatsUpdate();
      scheduleContentSave();
    }
    runFind({ scroll: false });
    showToast(`${count} kecocokan diganti`);
  }

  // ===========================
  // Notes Index & Search
  // ===========================
  async function loadNotesIndex() {
    try {
      const data = await api('/api/notes');
      state.notesDir = data.notesDir || '';
      state.notesLabel = data.notesLabel || 'Desktop';
      el.locationLabel.textContent = state.notesLabel;
      el.locationLabel.title = state.notesDir;
      state.folders = data.folders || [];
      state.files = data.files || [];
      updateToolbarForTab();
      renderFolderFilters();
      renderFileList();
    } catch {
      // silent
    }
  }

  let searchTimer = null;
  function handleSidebarSearch() {
    const q = el.sidebarSearch.value.trim();
    state.searchQuery = q;
    el.btnClearSearch.classList.toggle('hidden', !q);
    clearTimeout(searchTimer);
    if (!q) {
      state.searchResults = null;
      renderFileList();
      return;
    }
    searchTimer = setTimeout(async () => {
      try {
        const data = await api(`/api/notes?q=${encodeURIComponent(q)}`);
        state.searchResults = data.results || [];
        renderFileList();
      } catch {
        // silent
      }
    }, 180);
  }

  async function importTxtFiles(fileListObj) {
    const binaryRe = /\.(png|jpe?g|gif|webp|ico|bmp|mp4|mkv|avi|mov|mp3|wav|ogg|zip|rar|7z|exe|dll|pdf|docx?|xlsx?|pptx?|lnk)$/i;
    const files = Array.from(fileListObj || []).filter(f => !binaryRe.test(f.name));
    if (!files.length) {
      showToast('File biner tidak bisa dibuka sebagai teks');
      return;
    }
    for (const file of files) {
      const text = await file.text();
      await createNewDraftTab(text, detectTargetFromName(file.name), file.name);
    }
    showToast(`${files.length} file dibuka sebagai tab coretan`);
  }

  // ===========================
  // Visual Settings
  // ===========================
  function applyVisualSettings() {
    const fm = ['sans', 'serif', 'mono'].includes(state.settings.fontMode) ? state.settings.fontMode : 'sans';
    state.settings.fontMode = fm;
    state.layout.fontMode = fm;
    el.editor.style.fontSize = `${state.settings.fontSize}px`;
    el.centerPanel.classList.remove('font-sans', 'font-serif', 'font-mono');
    el.centerPanel.classList.add(`font-${fm}`);
    if (el.btnFontMode) {
      const fmObj = FONT_MODES.find(m => m.id === fm) || FONT_MODES[0];
      el.btnFontMode.textContent = `Aa · ${fmObj.label}`;
      el.btnFontMode.title = `Font aktif: ${fmObj.fullLabel} (klik untuk ganti)`;
    }
    autoResizeEditor();
    syncBackdropMetrics();
    if (el.wpmBtnLabel) el.wpmBtnLabel.textContent = `${state.settings.wpm} WPM`;
    el.inputWpm.value = state.settings.wpm;
    el.valWpm.textContent = state.settings.wpm;
    el.inputPause.value = state.settings.pauseSec;
    el.valPause.textContent = `${state.settings.pauseSec.toFixed(2)} dtk`;
    el.inputNewline.value = state.settings.newlineSec;
    el.valNewline.textContent = `${state.settings.newlineSec.toFixed(2)} dtk`;
  }

  // ===========================
  // Event Wiring
  // ===========================
  function bindEvents() {
    bindSplitGutters();

    el.editor.addEventListener('input', () => {
      const tab = getActiveTab();
      if (!tab) return;
      tab.content = el.editor.value;
      updateActiveTabTitle();
      autoResizeEditor();
      scheduleStatsUpdate();
      scheduleContentSave();
      if (isFindOpen()) runFind({ preserveIndex: true, scroll: false });
    });

    // Klik area kosong di dalam lembar kertas langsung memfokuskan editor
    if (el.editorSheet) {
      el.editorSheet.addEventListener('click', e => {
        if (e.target === el.editor || e.target.closest('.doc-sheet-head')) return;
        el.editor.focus();
      });
    }

    window.addEventListener('resize', () => {
      autoResizeEditor();
      syncBackdropMetrics();
    });

    const onSelectionMaybeChanged = () => {
      const key = `${el.editor.selectionStart}:${el.editor.selectionEnd}`;
      if (key === state.lastSelKey) return;
      const hadSel = state.lastSelKey.includes(':') && state.lastSelKey.split(':')[0] !== state.lastSelKey.split(':')[1];
      const hasSel = el.editor.selectionEnd > el.editor.selectionStart;
      state.lastSelKey = key;
      if (hasSel || hadSel) updateStatsAndOutline();
    };
    el.editor.addEventListener('select', onSelectionMaybeChanged);
    el.editor.addEventListener('keyup', onSelectionMaybeChanged);
    el.editor.addEventListener('mouseup', onSelectionMaybeChanged);

    // Rapikan seleksi double-click (hapus spasi/whitespace ikut keblok di Chromium Windows)
    const trimSelectionOffsets = (text, start, end) => {
      if (typeof text !== 'string' || end <= start) return null;
      let s = start;
      let e = end;
      while (s < e && /\s/.test(text[s])) s++;
      while (e > s && /\s/.test(text[e - 1])) e--;
      if (s === e || (s === start && e === end)) return null;
      return { start: s, end: e };
    };

    document.addEventListener('dblclick', ev => {
      if (ev.button !== 0 || ev.detail !== 2) return;
      const target = ev.target;
      const isTextControl = target && (
        target.tagName === 'TEXTAREA' ||
        (target.tagName === 'INPUT' && /^(text|search|url|tel|password)$/i.test(target.type))
      );

      if (isTextControl) {
        if (typeof target.selectionStart !== 'number' || typeof target.selectionEnd !== 'number') return;
        const trimmed = trimSelectionOffsets(target.value, target.selectionStart, target.selectionEnd);
        if (!trimmed) return;
        const prevTop = target.scrollTop;
        const prevLeft = target.scrollLeft;
        const dir = target.selectionDirection || 'none';
        target.setSelectionRange(trimmed.start, trimmed.end, dir);
        target.scrollTop = prevTop;
        target.scrollLeft = prevLeft;
        if (target === el.editor) onSelectionMaybeChanged();
        return;
      }

      const sel = window.getSelection ? window.getSelection() : null;
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (range.startContainer !== range.endContainer || range.startContainer.nodeType !== Node.TEXT_NODE) return;
      const text = range.startContainer.nodeValue || '';
      const trimmed = trimSelectionOffsets(text, range.startOffset, range.endOffset);
      if (!trimmed) return;
      const nextRange = document.createRange();
      nextRange.setStart(range.startContainer, trimmed.start);
      nextRange.setEnd(range.startContainer, trimmed.end);
      sel.removeAllRanges();
      sel.addRange(nextRange);
    });

    el.editor.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        if (!document.execCommand || !document.execCommand('insertText', false, '    ')) {
          const start = el.editor.selectionStart;
          const end = el.editor.selectionEnd;
          el.editor.value = el.editor.value.slice(0, start) + '    ' + el.editor.value.slice(end);
          el.editor.selectionStart = el.editor.selectionEnd = start + 4;
          el.editor.dispatchEvent(new Event('input'));
        }
      }
    });

    // Top bar toggles
    el.btnToggleSidebar.addEventListener('click', () => {
      state.layout.leftCollapsed = !state.layout.leftCollapsed;
      state.settings.sidebarOpen = !state.layout.leftCollapsed;
      applyLayout();
      saveLayout();
      scheduleSessionSave();
    });

    el.btnTogglePromptPanel.addEventListener('click', () => {
      state.layout.rightCollapsed = !state.layout.rightCollapsed;
      applyLayout();
      saveLayout();
      renderFileList();
    });

    el.btnNewTab.addEventListener('click', () => createNewDraftTab());
    if (el.btnTabsAdd) el.btnTabsAdd.addEventListener('click', () => createNewDraftTab());

    // Prompt panel actions
    el.btnAddPromptCard.addEventListener('click', addNewPromptCard);
    el.btnAttachPromptFile.addEventListener('click', attachPromptFileDialog);

    // Mode switcher
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setViewMode(btn.dataset.mode));
    });

    // Read Mode width switcher (separate from Mode Edit in localStorage)
    document.querySelectorAll('.read-width-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.layout.readWidth = btn.dataset.readWidth || 'wide';
        applyLayout();
        saveLayout();
        requestAnimationFrame(updateReadProgress);
      });
    });

    // Read Mode theme dots (Gelap Hangat / Sepia Gelap / Kertas Terang)
    document.querySelectorAll('.read-theme-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        state.layout.readTheme = dot.dataset.readTheme || 'warm-dark';
        applyLayout();
        saveLayout();
      });
    });

    // Read Mode font size controls (separate from Mode Edit, range 16px-32px)
    el.btnReadFontDown.addEventListener('click', () => {
      state.layout.readFontSize = clamp(state.layout.readFontSize - 1, 16, 32);
      applyLayout();
      saveLayout();
      requestAnimationFrame(updateReadProgress);
    });
    el.btnReadFontUp.addEventListener('click', () => {
      state.layout.readFontSize = clamp(state.layout.readFontSize + 1, 16, 32);
      applyLayout();
      saveLayout();
      requestAnimationFrame(updateReadProgress);
    });

    // Reading progress bar tracking
    el.readView.addEventListener('scroll', updateReadProgress, { passive: true });

    // Sidebar controls
    el.sidebarSearch.addEventListener('input', handleSidebarSearch);
    el.btnClearSearch.addEventListener('click', () => {
      el.sidebarSearch.value = '';
      handleSidebarSearch();
      el.sidebarSearch.focus();
    });

    el.btnOpenFolder.addEventListener('click', async () => {
      await api('/api/open-folder', { method: 'POST' }).catch(() => {});
      showToast(`Membuka ${state.notesLabel}...`);
    });

    el.btnChangeLocation.addEventListener('click', async () => {
      const input = prompt(
        `Lokasi penyimpanan file .txt saat ini:\n${state.notesDir}\n\nKetik "desktop" untuk kembali ke Desktop, "app" untuk folder dalam aplikasi, atau tempel path folder lain:`,
        state.notesDir
      );
      if (!input || !input.trim()) return;
      const val = input.trim();
      const body = val.toLowerCase() === 'desktop'
        ? { preset: 'desktop' }
        : val.toLowerCase() === 'app'
          ? { preset: 'app' }
          : { notesDir: val };
      try {
        const res = await api('/api/config', { method: 'POST', body: JSON.stringify(body) });
        state.activeFolderFilter = 'ALL';
        await loadNotesIndex();
        await loadPromptDoc();
        showToast(`Lokasi diubah ke ${res.notesLabel}`);
      } catch (err) {
        showToast(err.message);
      }
    });

    el.btnNewFolder.addEventListener('click', async () => {
      const name = prompt('Nama folder baru:');
      if (!name || !name.trim()) return;
      try {
        await api('/api/folder', { method: 'POST', body: JSON.stringify({ name: name.trim() }) });
        await loadNotesIndex();
        showToast(`Folder "${name.trim()}" dibuat`);
      } catch (err) {
        showToast(err.message);
      }
    });

    el.btnImportTxt.addEventListener('click', async () => {
      try {
        const res = await api('/api/pick-file', { method: 'POST' });
        if (res.fallback) {
          el.fileImportInput.click();
          return;
        }
        for (const p of res.paths || []) {
          await openExternalFile(p);
        }
      } catch (err) {
        showToast(err.message);
      }
    });
    el.fileImportInput.addEventListener('change', e => {
      importTxtFiles(e.target.files);
      e.target.value = '';
    });

    // Save / Rename modal
    el.btnSaveAs.addEventListener('click', () => {
      const tab = getActiveTab();
      if (!tab) return;
      const suggestedFolder = tab.type === 'file' && tab.path && tab.path.includes('/')
        ? tab.path.split('/').slice(0, -1).join('/')
        : '';
      const suggestedName = ((tab.type === 'file' || tab.type === 'external') && tab.name)
        ? tab.name
        : (tab.suggestedName || `${inferTabTitle(tab).replace(/[…<>:"/\\|?*]/g, '') || 'naskah'}.txt`);
      openModal('saveAs', null, suggestedFolder, suggestedName);
    });

    el.btnRenameFile.addEventListener('click', () => {
      const tab = getActiveTab();
      if (!tab || tab.type !== 'file') return;
      const parts = tab.path.split('/');
      const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : '';
      openModal('rename', tab.path, folder, tab.name);
    });

    el.btnModalCancel.addEventListener('click', closeModal);
    el.btnModalConfirm.addEventListener('click', confirmModal);
    el.modalFilename.addEventListener('keydown', e => {
      if (e.key === 'Enter') confirmModal();
      if (e.key === 'Escape') closeModal();
    });
    el.modalBackdrop.addEventListener('click', e => {
      if (e.target === el.modalBackdrop) closeModal();
    });

    // Template Dropdown
    el.btnTemplateMenu.addEventListener('click', e => {
      e.stopPropagation();
      el.templateDropdown.classList.toggle('hidden');
    });

    document.querySelectorAll('.dropdown-item').forEach(btn => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.template;
        el.templateDropdown.classList.add('hidden');
        const tab = getActiveTab();
        const tpl = TEMPLATES[key] || '';
        const targetMap = { shorts: 'shorts', kepikiran: 'kepikiran', review: 'review', metadata: 'free', ide: 'free' };
        if (tab && !(tab.content || '').trim()) {
          tab.content = tpl;
          tab.targetMode = targetMap[key] || 'free';
          applyActiveTabToEditor();
          await saveTabContent(tab);
          scheduleSessionSave();
        } else {
          await createNewDraftTab(tpl, targetMap[key] || 'free');
        }
        setViewMode('write');
        showToast('Template disisipkan');
      });
    });

    document.addEventListener('click', e => {
      if (!el.templateDropdown.contains(e.target) && !el.btnTemplateMenu.contains(e.target)) {
        el.templateDropdown.classList.add('hidden');
      }
      if (!el.voPopover.contains(e.target) && !el.btnVoSettings.contains(e.target)) {
        el.voPopover.classList.add('hidden');
      }
    });

    // Page width switcher (Sedang / Luas / Penuh)
    document.querySelectorAll('.width-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.layout.pageWidth = btn.dataset.width || 'wide';
        applyLayout();
        saveLayout();
        autoResizeEditor();
      });
    });

    // Editor font controls (Sans -> Buku Serif -> Mono)
    el.btnFontMode.addEventListener('click', () => {
      const curIdx = FONT_MODES.findIndex(m => m.id === state.settings.fontMode);
      const next = FONT_MODES[(curIdx + 1) % FONT_MODES.length];
      state.settings.fontMode = next.id;
      state.layout.fontMode = next.id;
      applyVisualSettings();
      saveLayout();
      scheduleSessionSave();
      showToast(`Font: ${next.fullLabel}`);
    });
    el.btnFontDown.addEventListener('click', () => {
      state.settings.fontSize = Math.max(12, state.settings.fontSize - 0.5);
      applyVisualSettings();
      scheduleSessionSave();
    });
    el.btnFontUp.addEventListener('click', () => {
      state.settings.fontSize = Math.min(26, state.settings.fontSize + 0.5);
      applyVisualSettings();
      scheduleSessionSave();
    });

    el.btnCopyAll.addEventListener('click', async () => {
      const tab = getActiveTab();
      if (!tab) return;
      try {
        await navigator.clipboard.writeText(tab.content || '');
        showToast('Seluruh naskah tersalin');
      } catch {
        showToast('Gagal menyalin');
      }
    });

    el.btnExportTxt.addEventListener('click', () => {
      const tab = getActiveTab();
      if (!tab) return;
      const fname = ((tab.type === 'file' || tab.type === 'external') && tab.name)
        ? tab.name
        : (tab.suggestedName || `${inferTabTitle(tab).replace(/[<>:"/\\|?*…]/g, '') || 'naskah'}.txt`);
      const blob = new Blob([tab.content || ''], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fname;
      a.click();
      URL.revokeObjectURL(a.href);
    });

    // Find & Replace
    el.btnToggleFind.addEventListener('click', () => {
      if (isFindOpen()) closeFindBar();
      else openFindBar({ focusReplace: false });
    });
    el.btnCloseFind.addEventListener('click', () => closeFindBar());
    el.btnFindCase.addEventListener('click', () => {
      state.findCaseSensitive = !state.findCaseSensitive;
      el.btnFindCase.classList.toggle('active', state.findCaseSensitive);
      runFind({ scroll: true });
    });
    el.findInput.addEventListener('input', () => runFind({ scroll: true }));
    el.findInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        jumpToMatch(state.findIndex + (e.shiftKey ? -1 : 1));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeFindBar();
      }
    });
    el.replaceInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        replaceOne();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeFindBar();
      }
    });
    el.btnFindNext.addEventListener('click', () => jumpToMatch(state.findIndex + 1));
    el.btnFindPrev.addEventListener('click', () => jumpToMatch(state.findIndex - 1));
    el.btnReplaceOne.addEventListener('click', replaceOne);
    el.btnReplaceAll.addEventListener('click', replaceAll);

    // Target Mode Cycle
    el.btnTargetMode.addEventListener('click', () => {
      const tab = getActiveTab();
      if (!tab) return;
      const curIdx = TARGET_MODES.findIndex(m => m.id === (tab.targetMode || 'free'));
      const next = TARGET_MODES[(curIdx + 1) % TARGET_MODES.length];
      tab.targetMode = next.id;
      updateToolbarForTab();
      updateStatsAndOutline();
      scheduleSessionSave();
    });

    // VO Settings Popover
    el.btnVoSettings.addEventListener('click', e => {
      e.stopPropagation();
      el.voPopover.classList.toggle('hidden');
    });

    const onVoSettingChange = () => {
      state.settings.wpm = Number(el.inputWpm.value);
      state.settings.pauseSec = Number(el.inputPause.value);
      state.settings.newlineSec = Number(el.inputNewline.value);
      applyVisualSettings();
      updateStatsAndOutline();
      renderFileList();
      scheduleSessionSave();
    };
    el.inputWpm.addEventListener('input', onVoSettingChange);
    el.inputPause.addEventListener('input', onVoSettingChange);
    el.inputNewline.addEventListener('input', onVoSettingChange);

    // Drag & Drop external files from Explorer
    let dragDepth = 0;
    const isExternalFileDrag = e => !state.dragTabId && e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    window.addEventListener('dragenter', e => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      dragDepth++;
      el.dropOverlay.classList.remove('hidden');
    });
    window.addEventListener('dragover', e => {
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
    });
    window.addEventListener('dragleave', e => {
      if (!isExternalFileDrag(e) && dragDepth === 0) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) el.dropOverlay.classList.add('hidden');
    });
    window.addEventListener('drop', e => {
      dragDepth = 0;
      el.dropOverlay.classList.add('hidden');
      if (!isExternalFileDrag(e)) return;
      e.preventDefault();
      if (e.dataTransfer && e.dataTransfer.files.length) {
        importTxtFiles(e.dataTransfer.files);
      }
    });

    // Global Shortcuts
    window.addEventListener('keydown', async e => {
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (state.promptSaveTimer) await savePromptDocNow(true);
        const tab = getActiveTab();
        if (!tab) return;
        if (e.shiftKey) {
          el.btnSaveAs.click();
        } else {
          await saveTabContent(tab);
          showToast('Tersimpan');
        }
      } else if (ctrl && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        openFindBar({ focusReplace: false });
      } else if (ctrl && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        openFindBar({ focusReplace: true });
      } else if (e.key === 'Escape') {
        if (!el.modalBackdrop.classList.contains('hidden')) {
          e.preventDefault();
          closeModal();
        } else if (isFindOpen()) {
          e.preventDefault();
          closeFindBar();
        } else if (state.viewMode === 'read') {
          e.preventDefault();
          setViewMode('write');
        }
      } else if ((ctrl || e.altKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createNewDraftTab();
      } else if (ctrl && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        if (state.viewMode === 'write') el.btnToggleSidebar.click();
      } else if (e.key === 'F9') {
        e.preventDefault();
        setViewMode(state.viewMode === 'read' ? 'write' : 'read');
      }
    });

    // Shutdown cleanly
    el.btnShutdown.addEventListener('click', async () => {
      await flushActiveSave();
      const tab = getActiveTab();
      if (tab) await saveTabContent(tab, true);
      if (state.promptDoc.path) await savePromptDocNow(true);
      await saveSessionNow();
      try {
        await api('/api/shutdown', { method: 'POST' });
      } catch {
        // ignore
      }
      document.body.innerHTML = '<div style="display:flex;height:100vh;align-items:center;justify-content:center;background:#121418;color:#8F98A8;font-family:Segoe UI,system-ui,sans-serif;font-size:14px;">Yora Script sudah dimatikan dengan aman. Jendela ini bisa ditutup.</div>';
      window.close();
    });

    // Flush unsaved data on close
    window.addEventListener('beforeunload', () => {
      const tab = getActiveTab();
      if (tab) {
        const endpoint = tab.type === 'external' && tab.path
          ? '/api/external/save'
          : (tab.type === 'file' && tab.path ? '/api/note' : '/api/draft');
        const payload = (tab.type === 'external' || tab.type === 'file') && tab.path
          ? { path: tab.path, content: tab.content }
          : { id: tab.id, content: tab.content };
        navigator.sendBeacon(endpoint, new Blob([JSON.stringify(payload)], { type: 'application/json' }));
      }
      if (state.promptDoc.type && state.promptDoc.path && state.promptSaveTimer) {
        const pEndpoint = state.promptDoc.type === 'external' ? '/api/external/save' : '/api/note';
        const pPayload = { path: state.promptDoc.path, content: state.promptDoc.blocks.join('\n\n---\n\n') };
        navigator.sendBeacon(pEndpoint, new Blob([JSON.stringify(pPayload)], { type: 'application/json' }));
      }
    });
  }

  // ===========================
  // Boot & Restore Session
  // ===========================
  async function init() {
    const hasSavedLayout = loadLayout();
    bindEvents();
    await loadNotesIndex();

    try {
      const session = await api('/api/session');
      if (session.settings) {
        Object.assign(state.settings, session.settings);
      }
      // Prefer localStorage fontMode if previously saved by user
      if (hasSavedLayout && ['sans', 'serif', 'mono'].includes(state.layout.fontMode)) {
        state.settings.fontMode = state.layout.fontMode;
      }
      if (!hasSavedLayout && typeof state.settings.sidebarOpen === 'boolean') {
        state.layout.leftCollapsed = !state.settings.sidebarOpen;
      }
      applyVisualSettings();
      applyLayout();

      const restoredTabs = [];
      for (const t of session.tabs || []) {
        if (t.type === 'file' && t.path) {
          try {
            const note = await api(`/api/note?path=${encodeURIComponent(t.path)}`);
            restoredTabs.push({
              id: t.id || genId('file'),
              type: 'file',
              path: note.path,
              name: note.name,
              content: note.content,
              targetMode: t.targetMode || detectTargetFromName(note.name)
            });
          } catch {
            // deleted externally
          }
        } else if (t.type === 'external' && t.path) {
          try {
            const ext = await api('/api/external/open', {
              method: 'POST',
              body: JSON.stringify({ path: t.path })
            });
            restoredTabs.push({
              id: t.id || genId('ext'),
              type: 'external',
              path: ext.path,
              name: ext.name,
              content: ext.content,
              targetMode: t.targetMode || detectTargetFromName(ext.name)
            });
          } catch {
            // moved/deleted externally
          }
        } else if (t.type === 'draft' && t.id) {
          const draft = await api(`/api/draft?id=${encodeURIComponent(t.id)}`).catch(() => ({ content: '' }));
          restoredTabs.push({
            id: t.id,
            type: 'draft',
            path: null,
            name: null,
            content: draft.content || '',
            targetMode: t.targetMode || 'free'
          });
        }
      }

      state.tabs = restoredTabs;
      await loadPromptDoc();

      const editableTabs = state.tabs.filter(t => !isPromptTab(t));
      if (editableTabs.length) {
        const savedActive = editableTabs.find(t => t.id === session.activeTabId);
        state.activeTabId = savedActive ? savedActive.id : editableTabs[0].id;
        applyActiveTabToEditor();
        renderTabs();
        renderFileList();
      } else {
        await createNewDraftTab();
      }
    } catch {
      applyVisualSettings();
      applyLayout();
      await loadPromptDoc();
      await createNewDraftTab();
    }
  }

  function connectSingleWindowChannel() {
    try {
      const es = new EventSource('/api/events');
      es.onmessage = async ev => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'open-external' && msg.path) {
            await openExternalFile(msg.path);
          }
          if (msg.type === 'open-external') {
            window.focus();
          }
        } catch {}
      };
    } catch {}
  }

  async function checkDuplicateWindow(openParam) {
    if (typeof BroadcastChannel === 'undefined') return false;
    return new Promise(resolve => {
      const bc = new BroadcastChannel('yora-script-single-window');
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          bc.close();
          resolve(false);
        }
      }, 180);

      bc.onmessage = ev => {
        if (ev.data && ev.data.type === 'pong-absorbed' && !settled) {
          settled = true;
          clearTimeout(timer);
          bc.close();
          resolve(true);
        }
      };

      bc.postMessage({ type: 'ping-absorb', openPath: openParam || '' });
    });
  }

  function startBroadcastListener() {
    if (typeof BroadcastChannel === 'undefined') return;
    const bc = new BroadcastChannel('yora-script-single-window');
    bc.onmessage = async ev => {
      const msg = ev.data;
      if (!msg || msg.type !== 'ping-absorb') return;
      bc.postMessage({ type: 'pong-absorbed' });
      if (msg.openPath) {
        await openExternalFile(msg.openPath);
      }
      window.focus();
    };
  }

  (async () => {
    const openParam = new URLSearchParams(window.location.search).get('open');
    const absorbed = await checkDuplicateWindow(openParam);
    if (absorbed) {
      window.close();
      return;
    }
    startBroadcastListener();
    await init();
    connectSingleWindowChannel();
    if (openParam) {
      await openExternalFile(openParam);
      window.history.replaceState({}, '', '/');
    }
  })();
})();
