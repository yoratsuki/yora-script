'use strict';

(() => {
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

  const state = {
    tabs: [],
    activeTabId: null,
    folders: [],
    notesDir: '',
    notesLabel: 'Desktop',
    files: [],
    activeFolderFilter: 'ALL',
    searchQuery: '',
    searchResults: null,
    viewMode: 'write',
    settings: {
      wpm: 145,
      pauseSec: 0.45,
      newlineSec: 0.18,
      fontSize: 15,
      fontMode: 'sans',
      sidebarOpen: true
    },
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
    autoScrollActive: false,
    autoScrollFloat: 0,
    dragTabId: null,
    autoScrollRaf: null,
    lastScrollTs: 0,
    activeReadIdx: 0
  };

  const $ = id => document.getElementById(id);

  const el = {
    tabsContainer: $('tabsContainer'),
    btnPromptTab: $('btnPromptTab'),
    modeSwitch: $('modeSwitch'),
    btnAddPromptCard: $('btnAddPromptCard'),
    promptCountBadge: $('promptCountBadge'),
    promptPinLabel: $('promptPinLabel'),
    scrollSpeedVal: $('scrollSpeedVal'),
    btnNewTab: $('btnNewTab'),
    btnToggleSidebar: $('btnToggleSidebar'),
    btnShutdown: $('btnShutdown'),
    sidebar: $('sidebar'),
    sidebarSearch: $('sidebarSearch'),
    btnClearSearch: $('btnClearSearch'),
    folderFilters: $('folderFilters'),
    fileList: $('fileList'),
    locationLabel: $('locationLabel'),
    btnOpenFolder: $('btnOpenFolder'),
    btnChangeLocation: $('btnChangeLocation'),
    btnNewFolder: $('btnNewFolder'),
    btnImportTxt: $('btnImportTxt'),
    fileImportInput: $('fileImportInput'),
    btnSaveAs: $('btnSaveAs'),
    saveAsLabel: $('saveAsLabel'),
    btnRenameFile: $('btnRenameFile'),
    btnTemplateMenu: $('btnTemplateMenu'),
    templateDropdown: $('templateDropdown'),
    btnToggleFind: $('btnToggleFind'),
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
    editorBackdrop: $('editorBackdrop'),
    editor: $('editor'),
    promptView: $('promptView'),
    promptCards: $('promptCards'),
        readView: $('readView'),
    btnAutoScroll: $('btnAutoScroll'),
    scrollSpeed: $('scrollSpeed'),
    readFontSize: $('readFontSize'),
    btnExitRead: $('btnExitRead'),
    readContent: $('readContent'),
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

  function getActiveTab() {
    return state.tabs.find(t => t.id === state.activeTabId) || null;
  }

  function inferTabTitle(tab) {
    if ((tab.type === 'file' || tab.type === 'external') && tab.name) return tab.name;
    const first = (tab.content || '').split(/\r?\n/).find(l => l.trim());
    if (first) {
      const clean = first.trim().slice(0, 26);
      return clean + (first.trim().length > 26 ? '…' : '');
    }
    return 'Tanpa Judul';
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

  function detectTargetFromName(name) {
    const lower = (name || '').toLowerCase();
    if (lower.includes('short') || lower.includes('ngenalin')) return 'shorts';
    if (lower.includes('kepikiran')) return 'kepikiran';
    if (lower.includes('review')) return 'review';
    return 'free';
  }

  // Persist Session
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

  // Persist Active Tab Content (Auto-save for BOTH saved files & unsaved drafts!)
  function scheduleContentSave() {
    const tab = getActiveTab();
    if (!tab) return;
    el.saveStatus.textContent = 'Menyimpan...';
    el.saveStatus.classList.add('saving');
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
        if (!silent) {
          el.saveStatus.textContent = 'Tersimpan langsung ke file asli';
          el.saveStatus.classList.remove('saving');
        }
      } else if (tab.type === 'file' && tab.path) {
        await api('/api/note', {
          method: 'POST',
          body: JSON.stringify({ path: tab.path, content: tab.content })
        });
        if (!silent) {
          el.saveStatus.textContent = 'Tersimpan';
          el.saveStatus.classList.remove('saving');
        }
        refreshFileListQuiet();
      } else {
        await api('/api/draft', {
          method: 'POST',
          body: JSON.stringify({ id: tab.id, content: tab.content })
        });
        if (!silent) {
          el.saveStatus.textContent = 'Coretan tersimpan otomatis';
          el.saveStatus.classList.remove('saving');
        }
      }
    } catch (err) {
      el.saveStatus.textContent = 'Gagal simpan!';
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
  }

  function updateActiveTabTitle() {
    const tab = getActiveTab();
    if (!tab || tab.type !== 'draft') return;
    const activeEl = el.tabsContainer.querySelector('.tab-item.active .tab-title');
    if (activeEl) {
      const nextTitle = inferTabTitle(tab);
      if (activeEl.textContent !== nextTitle) activeEl.textContent = nextTitle;
    }
  }

  function scheduleStatsUpdate() {
    clearTimeout(state.statsTimer);
    state.statsTimer = setTimeout(updateStatsAndOutline, 120);
  }

  function isPromptTab(tab) {
    if (!tab) return false;
    const raw = String(tab.name || tab.path || '').split(/[\\/]/).pop().toLowerCase();
    return raw === 'prth.txt';
  }

  function findPromptTab() {
    return state.tabs.find(t => isPromptTab(t)) || null;
  }

  async function openOrSwitchPromptTab() {
    const existing = findPromptTab();
    if (existing) {
      await switchTab(existing.id);
      return;
    }
    const foundFile = (state.files || []).find(f => String(f.name || '').toLowerCase() === 'prth.txt');
    if (foundFile) {
      await openFileInTab(foundFile.path);
      return;
    }
    try {
      const data = await api('/api/pick-file', { method: 'POST' });
      if (data && Array.isArray(data.paths) && data.paths.length) {
        for (const p of data.paths) await openExternalFile(p);
      }
    } catch {
      showToast('Buka file prth.txt lewat "Buka File..." sekali agar otomatis terpasang di tab Prompt');
    }
  }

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

  // Rendering
  function renderTabs() {
    const promptTab = findPromptTab();
    if (el.btnPromptTab) {
      const isPromptActive = Boolean(promptTab && promptTab.id === state.activeTabId);
      el.btnPromptTab.classList.toggle('active', isPromptActive);
      el.btnPromptTab.title = promptTab
        ? `Tab Khusus Prompt (${promptTab.path || promptTab.name})`
        : 'Buka tab khusus Prompt (prth.txt)';
      if (el.promptPinLabel) {
        el.promptPinLabel.textContent = promptTab ? 'Prompt (prth.txt)' : 'Prompt';
      }
    }

    el.tabsContainer.innerHTML = '';
    for (const tab of state.tabs) {
      if (isPromptTab(tab)) continue; // prth.txt tampil eksklusif di tab khusus Prompt sebelah kiri

      const btn = document.createElement('div');
      btn.className = 'tab-item' + (tab.id === state.activeTabId ? ' active' : '');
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

      // Drag-and-drop reorder tab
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
        ? 'Tidak ada catatan yang cocok.'
        : 'Folder masih kosong. Klik + untuk mulai nulis atau drag file teks/kode (.txt, .html, .js, dll) ke sini.';
      el.fileList.appendChild(empty);
      return;
    }

    for (const f of list) {
      const item = document.createElement('div');
      const isActive = activeTab && activeTab.type === 'file' && activeTab.path === f.path;
      item.className = 'file-item' + (isActive ? ' active' : '');

      const top = document.createElement('div');
      top.className = 'file-item-top';

      const name = document.createElement('div');
      name.className = 'file-item-name';
      name.textContent = f.name;
      top.appendChild(name);

      const actions = document.createElement('div');
      actions.className = 'file-item-actions';

      const btnRen = document.createElement('button');
      btnRen.className = 'file-act-btn';
      btnRen.textContent = '✎';
      btnRen.title = 'Rename / Pindah folder';
      btnRen.addEventListener('click', e => {
        e.stopPropagation();
        openModal('rename', f.path, f.folder, f.name);
      });

      const btnDel = document.createElement('button');
      btnDel.className = 'file-act-btn del';
      btnDel.textContent = '🗑';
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

      item.addEventListener('click', () => openFileInTab(f.path));
      el.fileList.appendChild(item);
    }
  }

  function updateToolbarForTab() {
    const tab = getActiveTab();
    if (!tab) return;
    if (tab.type === 'external') {
      el.saveAsLabel.textContent = 'Simpan Salinan';
      el.btnSaveAs.classList.remove('accent-btn');
      el.btnRenameFile.classList.add('hidden');
      el.filePathBadge.textContent = tab.path;
      el.saveStatus.textContent = 'Tersimpan langsung ke file asli';
    } else if (tab.type === 'file') {
      el.saveAsLabel.textContent = 'Simpan Salinan';
      el.btnSaveAs.classList.remove('accent-btn');
      el.btnRenameFile.classList.remove('hidden');
      el.filePathBadge.textContent = tab.path;
      el.saveStatus.textContent = 'Tersimpan';
    } else {
      el.saveAsLabel.textContent = `Simpan ke ${state.notesLabel}`;
      el.btnSaveAs.classList.add('accent-btn');
      el.btnRenameFile.classList.add('hidden');
      el.filePathBadge.textContent = 'Coretan Tanpa Judul (auto-save)';
      el.saveStatus.textContent = 'Coretan tersimpan otomatis';
    }
    el.saveStatus.classList.remove('saving');
    const modeObj = TARGET_MODES.find(m => m.id === (tab.targetMode || 'free')) || TARGET_MODES[0];
    el.btnTargetMode.textContent = modeObj.label;
  }

  function updateStatsAndOutline() {
    const tab = getActiveTab();
    if (!tab) return;
    const text = tab.content || '';

    // Check if text is selected inside editor
    let targetText = text;
    let isSelection = false;
    if (state.viewMode === 'write' && el.editor.selectionEnd > el.editor.selectionStart) {
      targetText = text.slice(el.editor.selectionStart, el.editor.selectionEnd);
      isSelection = true;
    }

    const stats = calcVoStats(targetText);
    el.selectionTag.classList.toggle('hidden', !isSelection);
    el.statWords.textContent = `${stats.words} kata`;
    el.statPauses.textContent = `${stats.pauses} jeda`;
    el.statDuration.textContent = `⏱ ${formatDuration(stats.seconds)}`;

    // Target progress meter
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
        el.shortsBadge.textContent = `Lewat +${stats.seconds - 60}d!`;
      }
    } else if (mode === 'kepikiran') {
      el.shortsMeter.classList.remove('hidden');
      const pct = Math.min(100, Math.round((stats.seconds / 480) * 100));
      el.shortsFill.style.width = `${pct}%`;
      el.shortsBadge.className = 'shorts-badge';
      if (stats.seconds < 180) {
        el.shortsFill.style.background = 'var(--accent)';
        el.shortsBadge.textContent = '< 3 menit';
      } else if (stats.seconds <= 480) {
        el.shortsFill.style.background = 'var(--green)';
        el.shortsBadge.classList.add('shorts-ok');
        el.shortsBadge.textContent = 'Pas 3–8m';
      } else {
        el.shortsFill.style.background = 'var(--amber)';
        el.shortsBadge.classList.add('shorts-warn');
        el.shortsBadge.textContent = '> 8 menit';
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
      pill.innerHTML = `<strong>${escapeHtml(shortTitle)}</strong> ${cur.dur}`;
      pill.addEventListener('click', () => {
        if (state.viewMode !== 'write') setViewMode('write');
        el.editor.focus();
        el.editor.setSelectionRange(cur.charOffset, cur.charOffset + cur.title.length);
        const lineHeight = state.settings.fontSize * 1.72;
        el.editor.scrollTop = Math.max(0, cur.lineIdx * lineHeight - 40);
      });
      el.outlineStrip.appendChild(pill);
    }
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // View Modes
  function setViewMode(mode) {
    stopAutoScroll();
    state.viewMode = mode;
    document.querySelectorAll('.mode-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    el.writeView.classList.toggle('hidden', mode !== 'write');
    el.promptView.classList.toggle('hidden', mode !== 'prompt');
    el.readView.classList.toggle('hidden', mode !== 'read');

    if (mode !== 'write') clearFindHighlights();
    if (mode === 'prompt') renderPromptCards();
    if (mode === 'read') renderReadView();
    if (mode === 'write') {
      if (isFindOpen()) runFind({ scroll: false });
      else el.editor.focus();
    } else if (mode === 'prompt' && isFindOpen()) {
      runFind({ scroll: false });
    }
  }

  function parsePromptBlocks(raw) {
    const text = String(raw || '');
    if (!text.trim()) return [];
    return text.split(/\r?\n[ \t]*(?:---+|=\={2,})[ \t]*(?:\r?\n|$)/).map(b => b.replace(/^\r?\n+|\r?\n+$/g, ''));
  }

  function syncPromptBlocksToTab(blocks, saveImmediate = false) {
    const tab = getActiveTab();
    if (!tab) return;
    tab.content = blocks.join('\n\n---\n\n');
    el.editor.value = tab.content;
    if (saveImmediate) saveTabContent(tab, true);
    else scheduleContentSave();
    scheduleStatsUpdate();
  }

  function renderPromptCards(focusIdx = -1, explicitBlocks = null) {
    const tab = getActiveTab();
    const blocks = Array.isArray(explicitBlocks) ? explicitBlocks : parsePromptBlocks((tab && tab.content) || '');
    if (el.promptCountBadge) {
      el.promptCountBadge.textContent = `${blocks.length} prompt`;
    }

    el.promptCards.innerHTML = '';
    if (!blocks.length) {
      el.promptCards.innerHTML = '<div class="empty-list">Belum ada prompt. Klik <strong>＋ Tambah Prompt</strong> di kanan atas untuk mulai menulis.</div>';
      return;
    }

    blocks.forEach((block, idx) => {
      const firstLine = (block.split(/\r?\n/).find(l => l.trim()) || `Prompt Baru #${idx + 1}`).trim();
      const card = document.createElement('div');
      card.className = 'prompt-card';

      const head = document.createElement('div');
      head.className = 'prompt-card-head';

      const title = document.createElement('div');
      title.className = 'prompt-card-title';
      title.textContent = `#${idx + 1} · ${firstLine}`;
      head.appendChild(title);

      const actions = document.createElement('div');
      actions.className = 'prompt-card-actions';

      const copyBtn = document.createElement('button');
      copyBtn.className = 'prompt-copy-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', async () => {
        const curVal = textarea.value;
        await navigator.clipboard.writeText(curVal);
        copyBtn.textContent = 'Tersalin ✓';
        showToast(`Prompt #${idx + 1} tersalin ke clipboard`);
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
      });
      actions.appendChild(copyBtn);

      const delBtn = document.createElement('button');
      delBtn.className = 'prompt-del-btn';
      delBtn.textContent = '🗑';
      delBtn.title = `Hapus Prompt #${idx + 1}`;
      delBtn.addEventListener('click', () => {
        if (textarea.value.trim() && !confirm(`Hapus Prompt #${idx + 1}?`)) return;
        blocks.splice(idx, 1);
        syncPromptBlocksToTab(blocks, true);
        renderPromptCards(-1, blocks);
        showToast(`Prompt #${idx + 1} dihapus`);
      });
      actions.appendChild(delBtn);

      head.appendChild(actions);

      const textarea = document.createElement('textarea');
      textarea.className = 'prompt-card-editor';
      textarea.spellcheck = false;
      textarea.placeholder = 'Tulis isi prompt di sini... otomatis tersimpan ke prth.txt';
      textarea.value = block;
      textarea.addEventListener('input', () => {
        blocks[idx] = textarea.value;
        const fl = (textarea.value.split(/\r?\n/).find(l => l.trim()) || `Prompt Baru #${idx + 1}`).trim();
        title.textContent = `#${idx + 1} · ${fl}`;
        syncPromptBlocksToTab(blocks);
      });

      card.appendChild(head);
      card.appendChild(textarea);
      el.promptCards.appendChild(card);

      if (idx === focusIdx) {
        setTimeout(() => {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          textarea.focus();
        }, 20);
      }
    });
  }

  function addNewPromptCard() {
    const tab = getActiveTab();
    if (!tab) return;
    const blocks = parsePromptBlocks(tab.content || '');
    blocks.push('');
    syncPromptBlocksToTab(blocks, true);
    renderPromptCards(blocks.length - 1, blocks);
  }

  function renderReadView() {
    const tab = getActiveTab();
    const raw = (tab && tab.content) || '';
    const lines = raw.split(/\r?\n/);
    el.readContent.innerHTML = '';
    el.readContent.style.fontSize = `${el.readFontSize.value}px`;

    let idx = 0;
    for (const line of lines) {
      if (!line.trim()) {
        const sp = document.createElement('div');
        sp.className = 'read-spacer';
        el.readContent.appendChild(sp);
        continue;
      }
      const div = document.createElement('div');
      div.className = 'read-line' + (/^BAGIAN\s+\d+/i.test(line.trim()) ? ' section-head' : '');
      div.dataset.idx = idx;
      div.textContent = line;
      const myIdx = idx;
      div.addEventListener('click', () => setActiveReadLine(myIdx));
      el.readContent.appendChild(div);
      idx++;
    }
    state.activeReadIdx = 0;
    setActiveReadLine(0, false);
  }

  function setActiveReadLine(idx, scroll = true) {
    const nodes = el.readContent.querySelectorAll('.read-line');
    if (!nodes.length) return;
    const clamped = Math.max(0, Math.min(nodes.length - 1, idx));
    state.activeReadIdx = clamped;
    nodes.forEach((n, i) => n.classList.toggle('active', i === clamped));
    if (scroll) {
      nodes[clamped].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function toggleAutoScroll() {
    if (state.autoScrollActive) {
      stopAutoScroll();
    } else {
      state.autoScrollActive = true;
      state.lastScrollTs = performance.now();
      state.autoScrollFloat = el.readContent.scrollTop;
      el.btnAutoScroll.textContent = '⏸ Pause (Spasi)';
      const step = ts => {
        if (!state.autoScrollActive) return;
        const dt = Math.min(0.1, Math.max(0, (ts - state.lastScrollTs) / 1000));
        state.lastScrollTs = ts;
        const pxPerSec = Number(el.scrollSpeed.value) || 28;
        state.autoScrollFloat += pxPerSec * dt;
        const maxScroll = Math.max(0, el.readContent.scrollHeight - el.readContent.clientHeight);
        if (state.autoScrollFloat >= maxScroll) {
          el.readContent.scrollTop = maxScroll;
          stopAutoScroll();
          return;
        }
        el.readContent.scrollTop = Math.floor(state.autoScrollFloat);
        state.autoScrollRaf = requestAnimationFrame(step);
      };
      state.autoScrollRaf = requestAnimationFrame(step);
    }
  }

  function stopAutoScroll() {
    state.autoScrollActive = false;
    if (state.autoScrollRaf) cancelAnimationFrame(state.autoScrollRaf);
    state.autoScrollRaf = null;
    el.btnAutoScroll.textContent = '▶ Auto-Scroll (Spasi)';
  }

  // Tabs Operations
  async function createNewDraftTab(initialContent = '', targetMode = 'free') {
    await flushActiveSave();
    const tab = {
      id: genId('draft'),
      type: 'draft',
      path: null,
      name: null,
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
    el.editor.focus();
  }

  async function openExternalFile(absPath) {
    const norm = s => String(s || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
    const normAbs = norm(absPath);
    const normBase = norm(state.notesDir);
    if (normBase && normAbs.startsWith(normBase + '/')) {
      const rel = String(absPath).replace(/\\/g, '/').slice(normBase.length + 1);
      if (rel && !rel.includes('/')) {
        await openFileInTab(rel);
        return;
      }
    }
    const existing = state.tabs.find(t => t.type === 'external' && norm(t.path) === normAbs);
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
    const norm = s => String(s || '').replace(/\\/g, '/').toLowerCase();
    const existing = state.tabs.find(t => t.type === 'file' && norm(t.path) === norm(relPath));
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
    if (!state.tabs.length) {
      await createNewDraftTab();
      return;
    }

    if (state.activeTabId === tabId) {
      const nextTab = state.tabs[Math.min(idx, state.tabs.length - 1)];
      state.activeTabId = nextTab.id;
    }

    applyActiveTabToEditor();
    renderTabs();
    renderFileList();
    scheduleSessionSave();
  }

  function applyActiveTabToEditor() {
    const tab = getActiveTab();
    if (!tab) return;
    el.editor.value = tab.content || '';
    updateToolbarForTab();
    updateStatsAndOutline();
    const isP = isPromptTab(tab);
    if (el.modeSwitch) el.modeSwitch.classList.toggle('hidden', isP);
    if (isP) {
      setViewMode('prompt');
    } else if (state.viewMode === 'prompt') {
      setViewMode('write');
    } else if (state.viewMode === 'read') {
      renderReadView();
    }
    if (!el.findBar.classList.contains('hidden')) {
      runFind({ scroll: false });
    }
  }

  // Modal: Save As / Rename
  function openModal(mode, targetPath = null, defaultFolder = 'Naskah', defaultName = '') {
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
      showToast('Isi nama file dulu bro');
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
        const openTab = state.tabs.find(t => t.type === 'file' && t.path === state.modalTargetPath);
        if (openTab) {
          openTab.path = res.path;
          openTab.name = res.name;
        }
        await loadNotesIndex();
        updateToolbarForTab();
        renderTabs();
        scheduleSessionSave();
        showToast(`Berhasil diubah jadi ${res.path}`);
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
      const openTab = state.tabs.find(t => t.type === 'file' && t.path === relPath);
      if (openTab) {
        openTab.type = 'draft';
        openTab.path = null;
        openTab.name = null;
        await saveTabContent(openTab, true);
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

  // Find & Replace (mendukung Mode Tulis + Mode Prompt tanpa mencuri fokus input)
  function isFindOpen() {
    return !el.findBar.classList.contains('hidden');
  }

  function syncBackdropMetrics() {
    if (!el.editorBackdrop || el.editorBackdrop.classList.contains('hidden')) return;
    el.editorBackdrop.style.fontSize = `${state.settings.fontSize}px`;
    el.editorBackdrop.classList.toggle('mono', state.settings.fontMode === 'mono');
    el.editorBackdrop.style.width = `${el.editor.clientWidth}px`;
    el.editorBackdrop.scrollTop = el.editor.scrollTop;
  }

  function clearFindHighlights() {
    if (el.editorBackdrop) {
      el.editorBackdrop.classList.add('hidden');
      el.editorBackdrop.innerHTML = '';
    }
    el.editor.classList.remove('find-overlay-active');
    if (el.promptCards) {
      el.promptCards.querySelectorAll('.prompt-card').forEach(c => {
        c.classList.remove('find-hit', 'find-active');
      });
    }
  }

  function openFindBar({ focusReplace = false } = {}) {
    const tab = getActiveTab();
    if (state.viewMode === 'read' && !isPromptTab(tab)) {
      setViewMode('write');
    }
    el.findBar.classList.remove('hidden');

    // Isi otomatis kotak cari jika user sedang memblok teks pendek di editor
    if (state.viewMode === 'write' && el.editor.selectionEnd > el.editor.selectionStart) {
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

  function closeFindBar() {
    el.findBar.classList.add('hidden');
    state.findMatches = [];
    state.findIndex = -1;
    el.findCount.textContent = '0/0';
    el.findCount.classList.remove('no-match');
    clearFindHighlights();
    if (state.viewMode === 'write') {
      el.editor.focus();
    }
  }

  function renderFindHighlights() {
    const q = el.findInput.value;
    if (!isFindOpen() || !q || !state.findMatches.length) {
      clearFindHighlights();
      return;
    }

    if (state.viewMode === 'prompt') {
      if (el.editorBackdrop) el.editorBackdrop.classList.add('hidden');
      el.editor.classList.remove('find-overlay-active');
      const cards = Array.from(el.promptCards.querySelectorAll('.prompt-card'));
      const hitCards = new Set(state.findMatches.map(m => m.cardIdx));
      const activeMatch = state.findMatches[state.findIndex];
      cards.forEach((c, idx) => {
        c.classList.toggle('find-hit', hitCards.has(idx));
        c.classList.toggle('find-active', Boolean(activeMatch && activeMatch.cardIdx === idx));
      });
      return;
    }

    if (state.viewMode !== 'write' || !el.editorBackdrop) return;

    const text = el.editor.value;
    const qLen = q.length;
    let html = '';
    let last = 0;
    for (let i = 0; i < state.findMatches.length; i++) {
      const m = state.findMatches[i];
      if (m.start > last) {
        html += escapeHtml(text.slice(last, m.start));
      }
      const cls = i === state.findIndex ? 'find-mark active' : 'find-mark';
      html += `<mark class="${cls}">${escapeHtml(text.slice(m.start, m.start + qLen))}</mark>`;
      last = m.start + qLen;
    }
    if (last < text.length) {
      html += escapeHtml(text.slice(last));
    }
    if (text.endsWith('\n')) html += '\n';

    el.editorBackdrop.innerHTML = html;
    el.editorBackdrop.classList.remove('hidden');
    el.editor.classList.add('find-overlay-active');
    syncBackdropMetrics();
  }

  function scrollToActiveMatch() {
    if (!state.findMatches.length || state.findIndex < 0) return;
    const active = state.findMatches[state.findIndex];

    if (state.viewMode === 'prompt') {
      const cards = el.promptCards.querySelectorAll('.prompt-card');
      const card = cards[active.cardIdx];
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (state.viewMode !== 'write' || !el.editorBackdrop) return;
    const mark = el.editorBackdrop.querySelector('.find-mark.active');
    if (mark) {
      const targetTop = Math.max(0, mark.offsetTop - (el.editor.clientHeight / 2) + (mark.offsetHeight / 2));
      el.editor.scrollTop = targetTop;
      el.editorBackdrop.scrollTop = el.editor.scrollTop;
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

    if (state.viewMode === 'prompt') {
      const areas = Array.from(el.promptCards.querySelectorAll('.prompt-card-editor'));
      areas.forEach((ta, cardIdx) => {
        const hay = state.findCaseSensitive ? ta.value : ta.value.toLowerCase();
        let pos = 0;
        while ((pos = hay.indexOf(needle, pos)) !== -1) {
          state.findMatches.push({ cardIdx, start: pos, end: pos + q.length });
          pos += needle.length;
        }
      });
    } else {
      const hay = state.findCaseSensitive ? el.editor.value : el.editor.value.toLowerCase();
      let pos = 0;
      while ((pos = hay.indexOf(needle, pos)) !== -1) {
        state.findMatches.push({ start: pos, end: pos + q.length });
        pos += needle.length;
      }
    }

    const len = state.findMatches.length;
    if (!len) {
      el.findCount.textContent = '0/0';
      el.findCount.classList.add('no-match');
      clearFindHighlights();
      return;
    }

    el.findCount.classList.remove('no-match');
    if (afterOffset >= 0 && state.viewMode === 'write') {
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

    if (state.viewMode === 'prompt') {
      const areas = Array.from(el.promptCards.querySelectorAll('.prompt-card-editor'));
      const ta = areas[m.cardIdx];
      if (!ta) {
        runFind({ scroll: true });
        return;
      }
      const slice = ta.value.slice(m.start, m.end);
      const matchesSlice = state.findCaseSensitive
        ? slice === q
        : slice.toLowerCase() === q.toLowerCase();
      if (!matchesSlice) {
        runFind({ scroll: true });
        return;
      }
      ta.value = ta.value.slice(0, m.start) + rep + ta.value.slice(m.end);
      ta.dispatchEvent(new Event('input'));
      runFind({ preserveIndex: true, scroll: true });
      return;
    }

    const curText = el.editor.value;
    const slice = curText.slice(m.start, m.end);
    const matchesSlice = state.findCaseSensitive
      ? slice === q
      : slice.toLowerCase() === q.toLowerCase();
    if (!matchesSlice) {
      runFind({ scroll: true });
      return;
    }

    const prevScroll = el.editor.scrollTop;
    el.editor.value = curText.slice(0, m.start) + rep + curText.slice(m.end);
    el.editor.scrollTop = prevScroll;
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

    if (state.viewMode === 'prompt') {
      const areas = Array.from(el.promptCards.querySelectorAll('.prompt-card-editor'));
      let total = 0;
      const blocks = areas.map((ta, idx) => {
        const matches = ta.value.match(regex);
        if (matches && matches.length) {
          total += matches.length;
          ta.value = ta.value.replace(regex, () => rep);
          const card = ta.closest('.prompt-card');
          const titleEl = card && card.querySelector('.prompt-card-title');
          if (titleEl) {
            const fl = (ta.value.split(/\r?\n/).find(l => l.trim()) || `Prompt Baru #${idx + 1}`).trim();
            titleEl.textContent = `#${idx + 1} · ${fl}`;
          }
        }
        return ta.value;
      });
      if (!total) {
        showToast('Tidak ada teks yang cocok');
        return;
      }
      syncPromptBlocksToTab(blocks, true);
      runFind({ scroll: false });
      showToast(`${total} kecocokan diganti`);
      return;
    }

    const matches = el.editor.value.match(regex);
    const count = matches ? matches.length : 0;
    if (!count) {
      showToast('Tidak ada teks yang cocok');
      return;
    }
    const prevScroll = el.editor.scrollTop;
    el.editor.value = el.editor.value.replace(regex, () => rep);
    el.editor.scrollTop = prevScroll;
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

  // Notes Index & Search
  async function loadNotesIndex() {
    try {
      const data = await api('/api/notes');
      state.notesDir = data.notesDir || '';
      state.notesLabel = data.notesLabel || 'Desktop';
      el.locationLabel.textContent = `📁 ${state.notesLabel}`;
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

  // Open dropped files as temporary draft tabs (never pollutes Desktop with duplicates)
  async function importTxtFiles(fileListObj) {
    const binaryRe = /\.(png|jpe?g|gif|webp|ico|bmp|mp4|mkv|avi|mov|mp3|wav|ogg|zip|rar|7z|exe|dll|pdf|docx?|xlsx?|pptx?|lnk)$/i;
    const files = Array.from(fileListObj || []).filter(f => !binaryRe.test(f.name));
    if (!files.length) {
      showToast('File biner (gambar/video/exe/zip) tidak bisa dibuka sebagai teks');
      return;
    }
    for (const file of files) {
      const text = await file.text();
      await createNewDraftTab(text, detectTargetFromName(file.name));
    }
    showToast(`${files.length} file dibuka sebagai tab coretan (untuk edit langsung di lokasi asli, pakai Buka File... atau Klik Kanan)`);
  }

  // Apply Editor Preferences
  function applyVisualSettings() {
    el.editor.style.fontSize = `${state.settings.fontSize}px`;
    el.editor.classList.toggle('mono', state.settings.fontMode === 'mono');
    syncBackdropMetrics();
    el.sidebar.classList.toggle('collapsed', !state.settings.sidebarOpen);
    el.btnVoSettings.textContent = `⚙ ${state.settings.wpm} WPM`;
    el.inputWpm.value = state.settings.wpm;
    el.valWpm.textContent = state.settings.wpm;
    el.inputPause.value = state.settings.pauseSec;
    el.valPause.textContent = `${state.settings.pauseSec.toFixed(2)} dtk`;
    el.inputNewline.value = state.settings.newlineSec;
    el.valNewline.textContent = `${state.settings.newlineSec.toFixed(2)} dtk`;
  }

  // Event Wiring
  function bindEvents() {
    el.editor.addEventListener('input', () => {
      const tab = getActiveTab();
      if (!tab) return;
      tab.content = el.editor.value;
      updateActiveTabTitle();
      scheduleStatsUpdate();
      scheduleContentSave();
      if (isFindOpen()) runFind({ preserveIndex: true, scroll: false });
    });
    el.editor.addEventListener('scroll', () => {
      if (el.editorBackdrop && !el.editorBackdrop.classList.contains('hidden')) {
        el.editorBackdrop.scrollTop = el.editor.scrollTop;
      }
    });
    window.addEventListener('resize', syncBackdropMetrics);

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

    el.btnNewTab.addEventListener('click', () => createNewDraftTab());

    el.btnToggleSidebar.addEventListener('click', () => {
      state.settings.sidebarOpen = !state.settings.sidebarOpen;
      applyVisualSettings();
      scheduleSessionSave();
    });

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

    el.btnSaveAs.addEventListener('click', () => {
      const tab = getActiveTab();
      if (!tab) return;
      const suggestedFolder = '';
      const suggestedName = tab.type === 'file' ? tab.name : `${inferTabTitle(tab).replace(/…$/, '')}.txt`;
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
      if (!el.templateDropdown.contains(e.target) && e.target !== el.btnTemplateMenu) {
        el.templateDropdown.classList.add('hidden');
      }
      if (!el.voPopover.contains(e.target) && e.target !== el.btnVoSettings) {
        el.voPopover.classList.add('hidden');
      }
    });

    // View Modes
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setViewMode(btn.dataset.mode));
    });
    if (el.btnAddPromptCard) el.btnAddPromptCard.addEventListener('click', addNewPromptCard);
    el.btnExitRead.addEventListener('click', () => setViewMode('write'));

    // Teleprompter controls
    el.btnAutoScroll.addEventListener('click', toggleAutoScroll);
    if (el.btnPromptTab) {
      el.btnPromptTab.addEventListener('click', openOrSwitchPromptTab);
    }
    if (el.scrollSpeed && el.scrollSpeedVal) {
      el.scrollSpeedVal.textContent = el.scrollSpeed.value;
      el.scrollSpeed.addEventListener('input', () => {
        el.scrollSpeedVal.textContent = el.scrollSpeed.value;
      });
    }
    el.readContent.addEventListener('wheel', () => {
      if (state.autoScrollActive) state.autoScrollFloat = el.readContent.scrollTop;
    }, { passive: true });
    el.readContent.addEventListener('pointerdown', () => {
      if (state.autoScrollActive) state.autoScrollFloat = el.readContent.scrollTop;
    }, { passive: true });
    el.readFontSize.addEventListener('input', () => {
      el.readContent.style.fontSize = `${el.readFontSize.value}px`;
    });

    // Font Controls
    el.btnFontMode.addEventListener('click', () => {
      state.settings.fontMode = state.settings.fontMode === 'sans' ? 'mono' : 'sans';
      applyVisualSettings();
      scheduleSessionSave();
    });
    el.btnFontDown.addEventListener('click', () => {
      state.settings.fontSize = Math.max(12, state.settings.fontSize - 1);
      applyVisualSettings();
      scheduleSessionSave();
    });
    el.btnFontUp.addEventListener('click', () => {
      state.settings.fontSize = Math.min(24, state.settings.fontSize + 1);
      applyVisualSettings();
      scheduleSessionSave();
    });

    el.btnCopyAll.addEventListener('click', async () => {
      const tab = getActiveTab();
      if (!tab) return;
      await navigator.clipboard.writeText(tab.content || '');
      showToast('Seluruh teks tersalin ✓');
    });

    el.btnExportTxt.addEventListener('click', () => {
      const tab = getActiveTab();
      if (!tab) return;
      const fname = (tab.type === 'file' || tab.type === 'external') ? tab.name : `${inferTabTitle(tab).replace(/[<>:"/\\|?*…]/g, '') || 'catatan'}.txt`;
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
    el.btnCloseFind.addEventListener('click', closeFindBar);
    if (el.btnFindCase) {
      el.btnFindCase.addEventListener('click', () => {
        state.findCaseSensitive = !state.findCaseSensitive;
        el.btnFindCase.classList.toggle('active', state.findCaseSensitive);
        runFind({ scroll: true });
      });
    }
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

    // Drag & Drop file dari Windows Explorer saja (tidak mengganggu drag geser tab / drag teks)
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
        const tab = getActiveTab();
        if (!tab) return;
        if (e.shiftKey || tab.type === 'draft') {
          if (e.shiftKey) {
            el.btnSaveAs.click();
          } else {
            await saveTabContent(tab);
            showToast('Coretan tersimpan otomatis ✓');
          }
        } else {
          await saveTabContent(tab);
          showToast('File tersimpan ✓');
        }
      } else if (ctrl && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        openFindBar({ focusReplace: false });
      } else if (ctrl && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        openFindBar({ focusReplace: true });
      } else if (e.key === 'Escape' && isFindOpen() && el.modalBackdrop.classList.contains('hidden')) {
        e.preventDefault();
        closeFindBar();
      } else if ((ctrl || e.altKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        createNewDraftTab();
      } else if (ctrl && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        el.btnToggleSidebar.click();
      } else if (e.key === 'F9') {
        e.preventDefault();
        setViewMode(state.viewMode === 'read' ? 'write' : 'read');
      } else if (state.viewMode === 'read') {
        if (e.key === 'Escape') {
          setViewMode('write');
        } else if (e.key === ' ') {
          e.preventDefault();
          toggleAutoScroll();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveReadLine(state.activeReadIdx + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActiveReadLine(state.activeReadIdx - 1);
        }
      }
    });

    // Shutdown cleanly
    el.btnShutdown.addEventListener('click', async () => {
      const tab = getActiveTab();
      if (tab) await saveTabContent(tab, true);
      await saveSessionNow();
      try {
        await api('/api/shutdown', { method: 'POST' });
      } catch {
        // ignore
      }
      document.body.innerHTML = '<div style="display:flex;height:100vh;align-items:center;justify-content:center;background:#0b132b;color:#92a6cc;font-family:Segoe UI,sans-serif;font-size:15px;">Yora Script sudah dimatikan dengan aman. Tab ini bisa ditutup.</div>';
      window.close();
    });

    // Flush unsaved data if window closed directly
    window.addEventListener('beforeunload', () => {
      const tab = getActiveTab();
      if (!tab) return;
      const endpoint = tab.type === 'external' && tab.path
        ? '/api/external/save'
        : (tab.type === 'file' && tab.path ? '/api/note' : '/api/draft');
      const payload = (tab.type === 'external' || tab.type === 'file') && tab.path
        ? { path: tab.path, content: tab.content }
        : { id: tab.id, content: tab.content };
      navigator.sendBeacon(endpoint, new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    });
  }

  // Boot & Restore Session (including unsaved drafts!)
  async function init() {
    bindEvents();
    await loadNotesIndex();

    try {
      const session = await api('/api/session');
      if (session.settings) {
        Object.assign(state.settings, session.settings);
      }
      applyVisualSettings();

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
            // file might have been deleted externally; skip cleanly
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
            // external file moved/deleted; skip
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

      if (restoredTabs.length) {
        state.tabs = restoredTabs;
        state.activeTabId = restoredTabs.some(t => t.id === session.activeTabId)
          ? session.activeTabId
          : restoredTabs[0].id;
        applyActiveTabToEditor();
        renderTabs();
        renderFileList();
      } else {
        await createNewDraftTab();
      }
    } catch {
      applyVisualSettings();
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
