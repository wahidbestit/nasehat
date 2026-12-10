/**
 * Mutiara Nasehat Qur'an & Sunnah - Main Interactive Engine
 * Responsive UI, Pattern Theme Engine, Audio Chime, Canvas Card Generator, Admin CRUD
 */

(() => {
  'use strict';

  // ==================== STATE MANAGEMENT ====================
  const STATE = {
    items: [],
    favorites: new Set(),
    activeCategory: 'semua',
    searchQuery: '',
    sortMode: 'number-asc',
    viewMode: 'grid', // 'grid' | 'list'
    currentDailyIndex: 0,
    currentModalItem: null,
    cardItem: null,
    theme: localStorage.getItem('nasehat_theme') || 'emerald',
    pattern: localStorage.getItem('nasehat_pattern') || 'pattern-arabesque',
    patternOpacity: localStorage.getItem('nasehat_pattern_opacity') || '12',
    adminPin: (() => {
      const stored = localStorage.getItem('nasehat_admin_pin');
      return (stored && stored !== 'admin123') ? stored : 'jokam354';
    })(),
    isAdminLoggedIn: sessionStorage.getItem('nasehat_admin_logged') === 'true',
    fontSizeLevel: 0, // -1, 0, 1, 2
    canvasRatio: '1:1', // '1:1' | '9:16'
    canvasTheme: 'emerald',
    tasbihCount: 0,
    tasbihTarget: 33,
    tasbihPhrase: 'سُبْحَانَ اللَّهِ'
  };

  // Audio Context for Peaceful Chime & Tasbih click
  let audioCtx = null;
  function getAudioContext() {
    if (!audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) audioCtx = new AudioCtxClass();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playPeacefulChime() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Gentle warm bell chords (F# major chord: F#4, A#4, C#5)
      const freqs = [369.99, 466.16, 554.37, 739.99];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.08 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 2.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 2.5);
      });
      showToast("Suasana hening diaktifkan", "info");
    } catch (e) {
      console.warn("Audio chime unsupported", e);
    }
  }

  function playTasbihClick() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }

  // ==================== INITIALIZATION ====================
  function init() {
    loadData();
    applyThemeAndPattern();
    setupEventListeners();
    setupScrollProgress();
    renderCategoryTabs();
    selectRandomDaily();
    renderCards();
    updateFavoritesBadge();
    updateAdminUiState();

    if (window.lucide) {
      window.lucide.createIcons();
    }

    // Real-time synchronization with server for all visitors
    syncFromServer();
  }

  async function syncFromServer() {
    try {
      const res = await fetch('/api/nasehat?t=' + Date.now());
      if (res.ok) {
        const serverItems = await res.json();
        if (Array.isArray(serverItems) && serverItems.length > 0) {
          STATE.items = serverItems;
          saveData();
          renderCards();
          renderCategoryTabs();
          if (document.getElementById('admin-nasehat-tbody')) {
            renderAdminTable();
          }
          const heroCount = document.getElementById('hero-total-count');
          const heroCats = document.getElementById('hero-category-count');
          if (heroCount) heroCount.textContent = `${STATE.items.length} Nasehat`;
          if (heroCats) {
            const cats = new Set(STATE.items.map(i => i.category || i.seri));
            heroCats.textContent = `${cats.size} Seri Topik`;
          }
        }
      }
    } catch (e) {
      // Offline / purely static fallback
    }
  }

  async function saveToServer() {
    try {
      const res = await fetch('/api/save-nasehat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin: STATE.adminPin,
          items: STATE.items
        })
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success) {
          showToast("Tersimpan ke Server untuk Semua Pengunjung! 🌐", "success");
          return true;
        } else {
          showToast(result.message || "Gagal menyimpan ke server", "error");
        }
      }
    } catch (e) {
      console.log("Server auto-save skipped (offline / local static):", e);
    }
    return false;
  }

  function loadData() {
    try {
      const stored = localStorage.getItem('nasehat_items');
      if (stored) {
        STATE.items = JSON.parse(stored);
        // Otomatis sinkronkan rujukan singkat jika ada data lama yang tersimpan di browser
        if (typeof INITIAL_NASEHAT_DATA !== 'undefined' && Array.isArray(STATE.items)) {
          let updated = false;
          STATE.items.forEach(item => {
            const initItem = INITIAL_NASEHAT_DATA.find(i => i.no === item.no || i.id === item.id);
            if (initItem) {
              if (item.hadits_ref && (item.hadits_ref.length > 35 || item.hadits_ref.includes('Hadits ini'))) {
                item.hadits_ref = initItem.hadits_ref;
                updated = true;
              }
              if (item.verse_ref && (item.verse_ref.length > 35 || item.verse_ref.includes('Ayat ini'))) {
                item.verse_ref = initItem.verse_ref;
                updated = true;
              }
              if (item.verse_arabic && (/[\u200c\u06E1\u06E4]/.test(item.verse_arabic) || item.verse_arabic.includes('وَ اعْبُدُوا') || item.verse_arabic.includes(' ، '))) {
                item.verse_arabic = initItem.verse_arabic;
                updated = true;
              }
              if (item.hadits_arabic && item.hadits_arabic.includes('وَ تَعَاوَنُوا')) {
                item.hadits_arabic = initItem.hadits_arabic;
                updated = true;
              }
            }
          });
          if (updated) saveData();
        }
      } else if (typeof INITIAL_NASEHAT_DATA !== 'undefined') {
        STATE.items = INITIAL_NASEHAT_DATA;
        saveData();
      }
    } catch (e) {
      console.error("Failed to load stored items, fallback to initial", e);
      if (typeof INITIAL_NASEHAT_DATA !== 'undefined') {
        STATE.items = INITIAL_NASEHAT_DATA;
      }
    }

    try {
      const favs = localStorage.getItem('nasehat_favs');
      if (favs) {
        STATE.favorites = new Set(JSON.parse(favs));
      }
    } catch (e) {
      STATE.favorites = new Set();
    }

    // Update hero stats
    const heroCount = document.getElementById('hero-total-count');
    const heroCats = document.getElementById('hero-category-count');
    if (heroCount) heroCount.textContent = `${STATE.items.length} Nasehat`;
    if (heroCats) {
      const cats = new Set(STATE.items.map(i => i.category || i.seri));
      heroCats.textContent = `${cats.size} Seri Topik`;
    }
  }

  function saveData() {
    try {
      localStorage.setItem('nasehat_items', JSON.stringify(STATE.items));
    } catch (e) {
      console.error("Failed to save items to localStorage", e);
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem('nasehat_favs', JSON.stringify([...STATE.favorites]));
    } catch (e) {}
    updateFavoritesBadge();
  }

  // ==================== TOAST NOTIFICATIONS ====================
  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border text-xs sm:text-sm font-semibold shadow-2xl backdrop-blur-xl transition-all duration-300 transform translate-y-3 opacity-0';

    let icon = 'check-circle-2';
    let colors = 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200';
    if (type === 'error') {
      icon = 'alert-triangle';
      colors = 'bg-rose-950/90 border-rose-500/50 text-rose-200';
    } else if (type === 'info') {
      icon = 'info';
      colors = 'bg-amber-950/90 border-amber-500/50 text-amber-200';
    }

    toast.className += ' ' + colors;
    toast.innerHTML = `
      <i data-lucide="${icon}" class="w-4 h-4 flex-shrink-0"></i>
      <span>${escapeHtml(message)}</span>
    `;

    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-3', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', '-translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // ==================== THEME & PATTERN ENGINE ====================
  function applyThemeAndPattern() {
    document.body.setAttribute('data-theme', STATE.theme);
    
    const layer = document.getElementById('pattern-layer');
    if (layer) {
      layer.className = 'pattern-overlay ' + STATE.pattern;
      layer.style.setProperty('--pattern-opacity', (parseInt(STATE.patternOpacity, 10) / 100).toString());
    }

    // Update theme modal active buttons
    document.querySelectorAll('.theme-choice-btn').forEach(btn => {
      if (btn.getAttribute('data-set-theme') === STATE.theme) {
        btn.classList.add('border-amber-400', 'ring-2', 'ring-amber-500/30');
      } else {
        btn.classList.remove('border-amber-400', 'ring-2', 'ring-amber-500/30');
      }
    });

    document.querySelectorAll('.pattern-choice-btn').forEach(btn => {
      if (btn.getAttribute('data-set-pattern') === STATE.pattern) {
        btn.classList.add('border-amber-400', 'ring-2', 'ring-amber-500/30');
      } else {
        btn.classList.remove('border-amber-400', 'ring-2', 'ring-amber-500/30');
      }
    });

    const range = document.getElementById('pattern-opacity-range');
    const label = document.getElementById('opacity-val-label');
    if (range) range.value = STATE.patternOpacity;
    if (label) label.textContent = `${STATE.patternOpacity}%`;
  }

  function setTheme(newTheme) {
    STATE.theme = newTheme;
    localStorage.setItem('nasehat_theme', newTheme);
    applyThemeAndPattern();
  }

  function setPattern(newPattern) {
    STATE.pattern = newPattern;
    localStorage.setItem('nasehat_pattern', newPattern);
    applyThemeAndPattern();
  }

  function setPatternOpacity(val) {
    STATE.patternOpacity = val;
    localStorage.setItem('nasehat_pattern_opacity', val);
    applyThemeAndPattern();
  }

  // ==================== READING PROGRESS ====================
  function setupScrollProgress() {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;

    window.addEventListener('scroll', () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const current = window.scrollY;
      const progress = total > 0 ? (current / total) * 100 : 0;
      bar.style.width = `${progress}%`;
    }, { passive: true });
  }

  // ==================== CATEGORIES & FILTERING ====================
  function getUniqueCategories() {
    const cats = new Map();
    STATE.items.forEach(item => {
      const c = item.category || (item.seri ? item.seri.replace('Seri ', '').trim() : 'Umum');
      cats.set(c, (cats.get(c) || 0) + 1);
    });
    return cats;
  }

  function renderCategoryTabs() {
    const container = document.getElementById('category-tabs-container');
    if (!container) return;

    const cats = getUniqueCategories();
    let html = `
      <button data-cat="semua" class="cat-pill-btn flex-shrink-0 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${STATE.activeCategory === 'semua' ? 'bg-amber-500 text-stone-900 shadow-lg shadow-amber-500/20' : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'}">
        Semua (${STATE.items.length})
      </button>
      <button data-cat="favorit" class="cat-pill-btn flex-shrink-0 px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 ${STATE.activeCategory === 'favorit' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'}">
        <i data-lucide="bookmark" class="w-3.5 h-3.5"></i>
        <span>Favorit (${STATE.favorites.size})</span>
      </button>
    `;

    cats.forEach((count, name) => {
      const isActive = STATE.activeCategory === name;
      html += `
        <button data-cat="${escapeHtml(name)}" class="cat-pill-btn flex-shrink-0 px-4 py-2 rounded-2xl text-xs font-bold transition-all ${isActive ? 'bg-amber-500 text-stone-900 shadow-lg shadow-amber-500/20' : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'}">
          ${escapeHtml(name)} (${count})
        </button>
      `;
    });

    container.innerHTML = html;
    if (window.lucide) window.lucide.createIcons();

    // Attach click handlers
    container.querySelectorAll('.cat-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.activeCategory = btn.getAttribute('data-cat');
        renderCategoryTabs();
        renderCards();
      });
    });
  }

  function updateFavoritesBadge() {
    const badge = document.getElementById('fav-badge-count');
    if (!badge) return;
    const count = STATE.favorites.size;
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function filterAndSortItems() {
    let result = [...STATE.items];

    // Filter by Category
    if (STATE.activeCategory === 'favorit') {
      result = result.filter(item => STATE.favorites.has(item.id));
    } else if (STATE.activeCategory !== 'semua') {
      result = result.filter(item => {
        const c = item.category || (item.seri ? item.seri.replace('Seri ', '').trim() : '');
        return c.toLowerCase() === STATE.activeCategory.toLowerCase();
      });
    }

    // Filter by Search Query
    if (STATE.searchQuery.trim()) {
      const q = STATE.searchQuery.toLowerCase().trim();
      result = result.filter(item => {
        const titleMatch = (item.title || '').toLowerCase().includes(q);
        const descMatch = (item.desc || '').toLowerCase().includes(q);
        const seriMatch = (item.seri || '').toLowerCase().includes(q);
        const refMatch = (item.verse_ref || '').toLowerCase().includes(q) || (item.hadits_ref || '').toLowerCase().includes(q);
        const pMatch = (item.paragraphs || []).some(p => p.toLowerCase().includes(q));
        return titleMatch || descMatch || seriMatch || refMatch || pMatch;
      });
    }

    // Sort Mode
    if (STATE.sortMode === 'number-asc') {
      result.sort((a, b) => parseInt(a.no, 10) - parseInt(b.no, 10));
    } else if (STATE.sortMode === 'number-desc') {
      result.sort((a, b) => parseInt(b.no, 10) - parseInt(a.no, 10));
    } else if (STATE.sortMode === 'title-asc') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (STATE.sortMode === 'featured') {
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return result;
  }

  // ==================== NASEHAT CARDS RENDERING ====================
  function renderCards() {
    const grid = document.getElementById('nasehat-grid');
    const emptyState = document.getElementById('empty-state');
    const countLabel = document.getElementById('filter-result-count');
    const activeBadge = document.getElementById('active-filter-badge');

    if (!grid) return;

    const filtered = filterAndSortItems();

    if (countLabel) countLabel.textContent = filtered.length;

    if (activeBadge) {
      if (STATE.activeCategory !== 'semua' || STATE.searchQuery) {
        let label = STATE.activeCategory !== 'semua' ? `Kategori: ${STATE.activeCategory}` : '';
        if (STATE.searchQuery) label += ` "${STATE.searchQuery}"`;
        activeBadge.textContent = label;
        activeBadge.classList.remove('hidden');
      } else {
        activeBadge.classList.add('hidden');
      }
    }

    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    // Handle View Mode: Grid vs List
    if (STATE.viewMode === 'list') {
      grid.className = 'flex flex-col gap-4';
    } else {
      grid.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
    }

    let cardsHtml = '';
    filtered.forEach((item, index) => {
      const isFav = STATE.favorites.has(item.id);
      const catName = item.category || (item.seri ? item.seri.replace('Seri ', '').trim() : 'Nasehat');
      
      // Highlight search
      const displayTitle = highlightSearch(item.title, STATE.searchQuery);
      const displayDesc = highlightSearch(item.desc, STATE.searchQuery);

      // Arabic snippet preview
      const arabicSnippet = item.verse_arabic || item.hadits_arabic || '';

      if (STATE.viewMode === 'list') {
        cardsHtml += `
          <div class="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group" data-card-id="${item.id}">
            <div class="flex items-start gap-4 flex-1">
              <span class="font-mono text-sm font-extrabold px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex-shrink-0">
                #${item.no}
              </span>
              <div>
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-[11px] font-semibold text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    ${escapeHtml(catName)}
                  </span>
                  ${item.featured ? '<span class="text-[10px] text-amber-300 font-bold px-1.5 py-0.5 rounded bg-amber-500/20">Unggulan</span>' : ''}
                </div>
                <h3 class="font-bold text-white text-base group-hover:text-amber-300 transition-colors cursor-pointer" onclick="window.NasehatApp.openReader('${item.id}')">
                  ${displayTitle}
                </h3>
                <p class="text-xs text-slate-300 mt-1 line-clamp-1 italic">
                  "${displayDesc}"
                </p>
              </div>
            </div>

            <div class="flex items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-white/10">
              <button onclick="window.NasehatApp.toggleFavorite('${item.id}')" class="p-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 ${isFav ? 'text-rose-400' : 'text-slate-400'}" title="Favorit">
                <i data-lucide="bookmark" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
              </button>
              <button onclick="window.NasehatApp.copyQuickQuote('${item.id}')" class="p-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-amber-300" title="Salin Teks">
                <i data-lucide="copy" class="w-4 h-4"></i>
              </button>
              <button onclick="window.NasehatApp.openCardGenerator('${item.id}')" class="p-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-sky-300" title="Buat Gambar">
                <i data-lucide="image" class="w-4 h-4"></i>
              </button>
              <button onclick="window.NasehatApp.openReader('${item.id}')" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold text-xs flex items-center gap-1.5 shadow">
                <span>Baca</span>
                <i data-lucide="chevron-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </div>
        `;
      } else {
        cardsHtml += `
          <div class="glass-card rounded-3xl p-6 flex flex-col justify-between group relative overflow-hidden" data-card-id="${item.id}">
            <!-- Background Octagonal Shimmer -->
            <div class="absolute -right-4 -bottom-4 w-28 h-28 opacity-5 pointer-events-none text-amber-300 font-arabic arabic-ornament text-7xl flex items-center justify-center">
              ۞
            </div>

            <div>
              <!-- Card Top Header -->
              <div class="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/10">
                <span class="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  #${item.no}
                </span>

                <div class="flex items-center gap-2">
                  <span class="text-[11px] font-semibold text-emerald-300 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    ${escapeHtml(catName)}
                  </span>
                  <button onclick="window.NasehatApp.toggleFavorite('${item.id}')" class="p-1.5 rounded-lg hover:bg-white/10 ${isFav ? 'text-rose-400' : 'text-slate-400 hover:text-rose-400'} transition-colors" title="Simpan ke Favorit">
                    <i data-lucide="bookmark" class="w-4 h-4 ${isFav ? 'fill-rose-500' : ''}"></i>
                  </button>
                </div>
              </div>

              <!-- Title & Desc -->
              <h3 class="font-bold text-white text-lg sm:text-xl group-hover:text-amber-300 transition-colors leading-snug cursor-pointer" onclick="window.NasehatApp.openReader('${item.id}')">
                ${displayTitle}
              </h3>

              <p class="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed italic line-clamp-3">
                "${displayDesc}"
              </p>

              <!-- Arabic Verse Preview snippet (if available) -->
              ${arabicSnippet ? `
                <div class="mt-4 p-3.5 rounded-2xl bg-black/30 border border-white/5 cursor-pointer" onclick="window.NasehatApp.openReader('${item.id}')">
                  <p class="font-arabic arabic-card-preview text-base sm:text-lg text-amber-200 text-right" lang="ar" dir="rtl">
                    ${escapeHtml(arabicSnippet)}
                  </p>
                  <p class="text-[10px] text-amber-400 font-semibold text-right mt-1.5 font-mono">
                    ${escapeHtml(item.verse_ref || item.hadits_ref || '')}
                  </p>
                </div>
              ` : ''}
            </div>

            <!-- Card Bottom Actions -->
            <div class="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <button onclick="window.NasehatApp.copyQuickQuote('${item.id}')" class="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-amber-300 text-xs transition-all" title="Salin Teks">
                  <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                </button>
                <button onclick="window.NasehatApp.shareToWhatsApp('${item.id}')" class="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-emerald-400 text-xs transition-all" title="Bagikan ke WA">
                  <i data-lucide="share-2" class="w-3.5 h-3.5"></i>
                </button>
                <button onclick="window.NasehatApp.openCardGenerator('${item.id}')" class="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-sky-300 text-xs transition-all" title="Buat Gambar Kutipan">
                  <i data-lucide="image" class="w-3.5 h-3.5"></i>
                </button>
              </div>

              <button onclick="window.NasehatApp.openReader('${item.id}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-900 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all hover:scale-105 active:scale-95">
                <span>Baca Lengkap</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>

          </div>
        `;
      }
    });

    grid.innerHTML = cardsHtml;
    if (window.lucide) window.lucide.createIcons();
  }

  function highlightSearch(text, query) {
    if (!text) return '';
    if (!query || !query.trim()) return escapeHtml(text);
    const q = escapeRegex(query.trim());
    const regex = new RegExp(`(${q})`, 'gi');
    return escapeHtml(text).replace(regex, '<mark class="bg-amber-400/40 text-amber-200 px-0.5 rounded font-bold">$1</mark>');
  }

  // ==================== DAILY NASEHAT (ACAK / FEATURED) ====================
  function selectRandomDaily() {
    if (STATE.items.length === 0) return;
    const rand = Math.floor(Math.random() * STATE.items.length);
    STATE.currentDailyIndex = rand;
    renderDailyCard();
  }

  function renderDailyCard() {
    const item = STATE.items[STATE.currentDailyIndex];
    if (!item) return;

    const noBadge = document.getElementById('daily-no-badge');
    const catPill = document.getElementById('daily-category-pill');
    const title = document.getElementById('daily-title');
    const desc = document.getElementById('daily-desc');
    const arabicBox = document.getElementById('daily-arabic-box');
    const arabic = document.getElementById('daily-arabic');
    const ref = document.getElementById('daily-ref');

    if (noBadge) noBadge.textContent = `#${item.no}`;
    if (catPill) catPill.textContent = item.category || item.seri || 'Nasehat';
    if (title) title.textContent = item.title;
    if (desc) desc.textContent = `"${item.desc}"`;

    const ar = item.verse_arabic || item.hadits_arabic;
    if (arabicBox && arabic && ref) {
      if (ar) {
        arabicBox.classList.remove('hidden');
        arabic.textContent = ar;
        ref.textContent = item.verse_ref || item.hadits_ref || '';
      } else {
        arabicBox.classList.add('hidden');
      }
    }
  }

  // ==================== READING MODAL ====================
  function openReader(id) {
    const item = STATE.items.find(i => i.id === id);
    if (!item) return;

    STATE.currentModalItem = item;

    const modal = document.getElementById('read-modal');
    const box = document.getElementById('read-modal-box');
    const noBadge = document.getElementById('modal-no-badge');
    const cat = document.getElementById('modal-category');
    const title = document.getElementById('modal-title');
    const desc = document.getElementById('modal-desc-highlight');
    const verseCard = document.getElementById('modal-verse-card');
    const verseAr = document.getElementById('modal-verse-arabic');
    const verseRef = document.getElementById('modal-verse-ref');
    const haditsCard = document.getElementById('modal-hadits-card');
    const haditsAr = document.getElementById('modal-hadits-arabic');
    const haditsRef = document.getElementById('modal-hadits-ref');
    const doaCard = document.getElementById('modal-doa-card');
    const doaAr = document.getElementById('modal-doa-arabic');
    const pContainer = document.getElementById('modal-paragraphs-container');
    const favBtn = document.getElementById('modal-fav-btn');

    if (noBadge) noBadge.textContent = `#${item.no}`;
    if (cat) cat.textContent = item.seri || item.category || 'Mutiara Nasehat';
    if (title) title.textContent = item.title;
    if (desc) desc.textContent = `“${item.desc}”`;

    // Verse
    if (item.verse_arabic && verseCard && verseAr && verseRef) {
      verseCard.classList.remove('hidden');
      verseAr.textContent = item.verse_arabic;
      verseRef.textContent = item.verse_ref || 'Al-Qur\'an';
    } else if (verseCard) {
      verseCard.classList.add('hidden');
    }

    // Hadith
    if (item.hadits_arabic && haditsCard && haditsAr && haditsRef) {
      haditsCard.classList.remove('hidden');
      haditsAr.textContent = item.hadits_arabic;
      haditsRef.textContent = item.hadits_ref || 'Hadits Shahih';
    } else if (haditsCard) {
      haditsCard.classList.add('hidden');
    }

    // Doa
    if (item.doa_arabic && doaCard && doaAr) {
      doaCard.classList.remove('hidden');
      doaAr.textContent = item.doa_arabic;
    } else if (doaCard) {
      doaCard.classList.add('hidden');
    }

    // Paragraphs
    if (pContainer) {
      let pHtml = '';
      const list = item.paragraphs || [];
      list.forEach(p => {
        if (!p || p.trim().length === 0) return;
        const trimmed = p.trim();
        const isPureArabic = /[\u0600-\u06FF]/.test(trimmed) && !/[A-Za-z]/.test(trimmed);
        // Check if paragraph is pure Arabic, question, or short reminder
        if (isPureArabic) {
          pHtml += `<p class="font-arabic arabic-prose text-xl sm:text-2xl text-amber-200 text-right" lang="ar" dir="rtl">${escapeHtml(trimmed)}</p>`;
        } else if (trimmed.endsWith('?') || trimmed.startsWith('Apakah') || trimmed.startsWith('Coba tanyakan')) {
          pHtml += `
            <div class="p-4 rounded-xl bg-amber-500/10 border-l-4 border-amber-400 my-3">
              <p class="font-semibold text-amber-200">${escapeHtml(trimmed)}</p>
            </div>
          `;
        } else if (trimmed.startsWith('Alhamdulillah') || trimmed.startsWith('Segala puji')) {
          pHtml += `<p class="italic text-slate-300 font-medium">${escapeHtml(trimmed)}</p>`;
        } else if (trimmed.length < 50 && (trimmed.includes(':') || trimmed.endsWith('.'))) {
          pHtml += `<h5 class="font-bold text-amber-400 text-base mt-4">${escapeHtml(trimmed)}</h5>`;
        } else {
          pHtml += `<p class="text-slate-200 leading-relaxed">${escapeHtml(trimmed)}</p>`;
        }
      });
      pContainer.innerHTML = pHtml;
    }

    // Update favorite button state in modal
    if (favBtn) {
      const isFav = STATE.favorites.has(item.id);
      favBtn.innerHTML = `<i data-lucide="bookmark" class="w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-400' : ''}"></i>`;
    }

    applyModalFontSize();

    // Show modal with animation
    if (modal && box) {
      modal.classList.remove('hidden');
      requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
        box.classList.remove('scale-95');
        box.classList.add('scale-100');
      });
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function closeReader() {
    const modal = document.getElementById('read-modal');
    const box = document.getElementById('read-modal-box');
    if (!modal || !box) return;

    box.classList.remove('scale-100');
    box.classList.add('scale-95');
    modal.classList.add('opacity-0');
    setTimeout(() => {
      modal.classList.add('hidden');
      STATE.currentModalItem = null;
    }, 280);
  }

  function navigateModal(direction) {
    if (!STATE.currentModalItem) return;
    const currentIndex = STATE.items.findIndex(i => i.id === STATE.currentModalItem.id);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex + direction;
    if (nextIndex < 0) nextIndex = STATE.items.length - 1;
    if (nextIndex >= STATE.items.length) nextIndex = 0;

    openReader(STATE.items[nextIndex].id);
  }

  function adjustFontSize(delta) {
    STATE.fontSizeLevel = Math.max(-1, Math.min(2, STATE.fontSizeLevel + delta));
    applyModalFontSize();
  }

  function applyModalFontSize() {
    const body = document.getElementById('modal-article-body');
    if (!body) return;
    const sizes = ['text-sm', 'text-base', 'text-lg', 'text-xl'];
    sizes.forEach(s => body.classList.remove(s));
    const targetSize = sizes[STATE.fontSizeLevel + 1];
    body.classList.add(targetSize);

    const arabicScales = ['1.35rem', '1.55rem', '1.8rem', '2.05rem'];
    const arabicTarget = arabicScales[STATE.fontSizeLevel + 1] || '1.55rem';
    ['modal-verse-arabic', 'modal-hadits-arabic', 'modal-doa-arabic'].forEach(elId => {
      const el = document.getElementById(elId);
      if (el) el.style.fontSize = arabicTarget;
    });
  }

  // ==================== QUOTE SHARING & CLIPBOARD ====================
  function copyQuickQuote(id) {
    const item = STATE.items.find(i => i.id === id);
    if (!item) return;

    let text = `*NASEHAT #${item.no}: ${item.title}*\n`;
    text += `_${item.seri || item.category}_\n\n`;
    text += `"${item.desc}"\n\n`;
    if (item.verse_arabic) text += `${item.verse_arabic}\n(${item.verse_ref || 'Al-Qur\'an'})\n\n`;
    if (item.hadits_arabic) text += `${item.hadits_arabic}\n(${item.hadits_ref || 'Hadits'})\n\n`;
    text += `✨ Baca selengkapnya di: ${window.location.origin}${window.location.pathname}#${item.id}\n`;
    text += `#yukngaji #nasehatislami #dakwah`;

    navigator.clipboard.writeText(text).then(() => {
      showToast(`Nasehat #${item.no} berhasil disalin!`, 'success');
    }).catch(() => {
      showToast("Gagal menyalin teks", 'error');
    });
  }

  function shareToWhatsApp(id) {
    const item = STATE.items.find(i => i.id === id);
    if (!item) return;

    let msg = `*Mutiara Nasehat #${item.no}*\n`;
    msg += `*${item.title}*\n\n`;
    msg += `"${item.desc}"\n\n`;
    if (item.verse_ref) msg += `📖 Dalil: ${item.verse_ref}\n`;
    if (item.hadits_ref) msg += `📜 Sabda Nabi: ${item.hadits_ref}\n\n`;
    msg += `🔗 Baca selengkapnya: ${window.location.origin}${window.location.pathname}#${item.id}`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  }

  function toggleFavorite(id) {
    if (STATE.favorites.has(id)) {
      STATE.favorites.delete(id);
      showToast("Dihapus dari Favorit", "info");
    } else {
      STATE.favorites.add(id);
      showToast("Tersimpan di Favorit ❤️", "success");
      if (window.confetti) {
        window.confetti({ particleCount: 25, spread: 60, origin: { y: 0.8 } });
      }
    }
    saveFavorites();
    renderCards();
    renderCategoryTabs();
    if (STATE.currentModalItem && STATE.currentModalItem.id === id) {
      const favBtn = document.getElementById('modal-fav-btn');
      if (favBtn) {
        const isFav = STATE.favorites.has(id);
        favBtn.innerHTML = `<i data-lucide="bookmark" class="w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-400' : ''}"></i>`;
        if (window.lucide) window.lucide.createIcons();
      }
    }
  }

  // ==================== SOCIAL MEDIA QUOTE CARD GENERATOR (CANVAS) ====================
  function openCardGenerator(id) {
    const item = STATE.items.find(i => i.id === id) || STATE.currentModalItem || STATE.items[0];
    if (!item) return;

    STATE.cardItem = item;

    const modal = document.getElementById('card-gen-modal');
    if (modal) {
      modal.classList.remove('hidden');
      requestAnimationFrame(() => modal.classList.remove('opacity-0'));
    }

    renderQuoteCanvas();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (STATE.cardItem && STATE.cardItem.id === item.id) {
          renderQuoteCanvas();
        }
      });
    }
  }

  function closeCardGenerator() {
    const modal = document.getElementById('card-gen-modal');
    if (modal) {
      modal.classList.add('opacity-0');
      setTimeout(() => {
        modal.classList.add('hidden');
      }, 280);
    }
  }

  function cleanReference(ref) {
    if (!ref) return '';
    let cleaned = ref.trim();
    // Jika format panjang berantakan, ekstrak sitasi standar
    const match = cleaned.match(/(QS\.\s*[\w\-]+:\s*\d+|HR\.\s*[\w\s\.\d\–\-]+|Shahih\s*[\w\s]+)/i);
    if (match) {
      cleaned = match[0].trim();
    }
    if (cleaned.length > 38) {
      cleaned = cleaned.slice(0, 35) + '...';
    }
    return cleaned;
  }

  function getWrappedLines(ctx, text, maxWidth) {
    if (!text) return [];
    const cleanText = text.toString().replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
    const words = cleanText.split(' ');
    const lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine ? (currentLine + ' ' + word) : word;
      const testWidth = ctx.measureText(testLine).width;

      if (testWidth > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    return lines;
  }

  function renderQuoteCanvas() {
    const canvas = document.getElementById('quote-canvas');
    const item = STATE.cardItem || STATE.currentModalItem || STATE.items[0];
    if (!canvas || !item) return;

    const ctx = canvas.getContext('2d');
    const isSquare = STATE.canvasRatio === '1:1';
    const width = 1080;
    const height = isSquare ? 1080 : 1920;

    canvas.width = width;
    canvas.height = height;

    // Theme Background Gradients
    let grad;
    if (STATE.canvasTheme === 'emerald') {
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#02241b');
      grad.addColorStop(0.5, '#064e3b');
      grad.addColorStop(1, '#011912');
    } else if (STATE.canvasTheme === 'sapphire') {
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#061326');
      grad.addColorStop(0.5, '#1e3a8a');
      grad.addColorStop(1, '#030a14');
    } else if (STATE.canvasTheme === 'batik') {
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#240d04');
      grad.addColorStop(0.5, '#5c2409');
      grad.addColorStop(1, '#140602');
    } else {
      grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, '#141210');
      grad.addColorStop(0.5, '#292524');
      grad.addColorStop(1, '#090807');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Decorative Gold Outer Frames (Rounded)
    const frameMargin = 45;
    const innerMargin = 58;
    
    // Outer Border
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    roundRect(ctx, frameMargin, frameMargin, width - frameMargin * 2, height - frameMargin * 2, 28, false, true);

    // Inner Delicate Border
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, innerMargin, innerMargin, width - innerMargin * 2, height - innerMargin * 2, 18, false, true);

    // Corner Ornaments
    drawCornerStar(ctx, innerMargin + 14, innerMargin + 14);
    drawCornerStar(ctx, width - innerMargin - 14, innerMargin + 14);
    drawCornerStar(ctx, innerMargin + 14, height - innerMargin - 14);
    drawCornerStar(ctx, width - innerMargin - 14, height - innerMargin - 14);

    // Dynamic Layout Safe Width (Lebar batas aman teks)
    const maxSafeWidth = width - 260; // 820px, sisa 130px di kanan & kiri (sangat lapang dari bingkai)
    const centerX = width / 2;

    // Persiapan Ukuran Font Dinamis & Pengukuran Baris
    const rawTitle = item.title || '';
    let titleFontSize = 40;
    let titleLineHeight = 52;
    if (rawTitle.length > 60) {
      titleFontSize = 30;
      titleLineHeight = 42;
    } else if (rawTitle.length > 40) {
      titleFontSize = 34;
      titleLineHeight = 46;
    }

    // Arabic text (Verse / Hadith)
    const arabicFontFamily = '"Noto Naskh Arabic", "Scheherazade New", "Amiri", serif';
    const arabicTxt = (item.verse_arabic || item.hadits_arabic || '').trim();
    let arabicFontSize = 32;
    if (arabicTxt.length > 180) {
      arabicFontSize = 22;
    } else if (arabicTxt.length > 120) {
      arabicFontSize = 24;
    } else if (arabicTxt.length > 75) {
      arabicFontSize = 27;
    }

    // Reference Text
    const rawRef = cleanReference(item.verse_ref || item.hadits_ref || '');

    // Description / Quote
    const rawDesc = item.desc || '';
    let descFontSize = 25;
    let descLineHeight = 36;
    if (rawDesc.length > 100) {
      descFontSize = 21;
      descLineHeight = 32;
    }

    const bismillahHeight = 44;
    const badgeHeight = 34;
    const dividerHeight = 18;
    const refTagHeight = rawRef ? 28 : 0;

    const gap1 = 16; // Bismillah ke Badge
    const gap2 = 22; // Badge ke Judul
    const gap3 = 18; // Judul ke Divider
    const gap4 = 22; // Divider ke Arab / Deskripsi
    const gap5 = arabicTxt && rawRef ? 16 : 0; // Arab ke Rujukan
    const gap6 = arabicTxt ? 22 : 0; // Blok Arab ke Deskripsi

    // Batas area gambar atas & bawah
    const availableAreaHeight = height - (isSquare ? 210 : 360);

    let titleLines = [];
    let titleBlockHeight = 0;
    let arabicLines = [];
    let arabicLineHeight = Math.round(arabicFontSize * 2.25);
    let arabicBlockHeight = 0;
    let descLines = [];
    let descBlockHeight = 0;
    let totalContentHeight = 0;

    // Auto-fit loop agar teks Arab tidak bertabrakan dan tidak pernah melewati bingkai
    for (let attempt = 0; attempt < 6; attempt++) {
      ctx.font = `bold ${titleFontSize}px "Outfit", sans-serif`;
      titleLines = getWrappedLines(ctx, rawTitle, maxSafeWidth);
      titleBlockHeight = titleLines.length * titleLineHeight;

      if (arabicTxt) {
        arabicLineHeight = Math.round(arabicFontSize * 2.25);
        ctx.save();
        ctx.direction = 'rtl';
        ctx.font = `500 ${arabicFontSize}px ${arabicFontFamily}`;
        arabicLines = getWrappedLines(ctx, arabicTxt, maxSafeWidth - 40);
        ctx.restore();
        arabicBlockHeight = arabicLines.length * arabicLineHeight;
      } else {
        arabicLines = [];
        arabicBlockHeight = 0;
      }

      ctx.font = `italic ${descFontSize}px "Plus Jakarta Sans", sans-serif`;
      descLines = getWrappedLines(ctx, `“${rawDesc}”`, maxSafeWidth);
      descBlockHeight = descLines.length * descLineHeight;

      totalContentHeight =
        bismillahHeight + gap1 +
        badgeHeight + gap2 +
        titleBlockHeight + gap3 +
        dividerHeight + gap4 +
        (arabicTxt ? (arabicBlockHeight + gap5 + refTagHeight + gap6) : 0) +
        descBlockHeight;

      if (totalContentHeight <= availableAreaHeight || attempt === 5) {
        break;
      }
      if (arabicFontSize > 18) arabicFontSize -= 2;
      if (titleFontSize > 24) {
        titleFontSize -= 2;
        titleLineHeight = Math.round(titleFontSize * 1.35);
      }
      if (descFontSize > 18) {
        descFontSize -= 1;
        descLineHeight = Math.round(descFontSize * 1.45);
      }
    }

    const startY = Math.max(isSquare ? 90 : 170, Math.floor((height - totalContentHeight) / 2) - 10);

    // ==================== RENDERING BERURUTAN (FLOW-BASED Y) ====================
    let currY = startY;
    ctx.textAlign = 'center';

    // 1. Bismillah
    ctx.save();
    ctx.direction = 'rtl';
    ctx.fillStyle = '#fef08a';
    ctx.font = `500 30px ${arabicFontFamily}`;
    ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', centerX, currY + 32);
    ctx.restore();
    currY += bismillahHeight + gap1;

    // 2. Badge Kategori / Seri
    const seriText = (item.seri || item.category || 'Mutiara Nasehat').toUpperCase();
    ctx.font = 'bold 14px "Plus Jakarta Sans", sans-serif';
    const badgeTextWidth = ctx.measureText(seriText).width;
    const badgeBoxWidth = badgeTextWidth + 36;
    
    ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
    roundRect(ctx, centerX - badgeBoxWidth / 2, currY, badgeBoxWidth, badgeHeight, 17, true, false);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 1;
    roundRect(ctx, centerX - badgeBoxWidth / 2, currY, badgeBoxWidth, badgeHeight, 17, false, true);

    ctx.fillStyle = '#fbbf24';
    ctx.fillText(seriText, centerX, currY + 22);
    currY += badgeHeight + gap2;

    // 3. Judul Nasehat (Dynamic Multi-line)
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${titleFontSize}px "Outfit", sans-serif`;
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, centerX, currY + (idx * titleLineHeight) + titleFontSize * 0.85);
    });
    currY += titleBlockHeight + gap3;

    // 4. Ornamen Pembatas Estetis (Divider)
    ctx.fillStyle = 'rgba(245, 158, 11, 0.6)';
    ctx.font = '16px serif';
    ctx.fillText('✦ ── ۞ ── ✦', centerX, currY + 14);
    currY += dividerHeight + gap4;

    // 5. Ayat / Hadits Arab (Jika ada)
    if (arabicTxt && arabicLines.length > 0) {
      ctx.save();
      ctx.direction = 'rtl';
      ctx.fillStyle = '#fde047';
      ctx.font = `500 ${arabicFontSize}px ${arabicFontFamily}`;
      arabicLines.forEach((line, idx) => {
        ctx.fillText(line, centerX, currY + (idx * arabicLineHeight) + arabicFontSize * 1.15);
      });
      ctx.restore();
      currY += arabicBlockHeight + gap5;

      // 6. Rujukan Dalil (Pill Tag Elegan)
      if (rawRef) {
        ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
        const refWidth = ctx.measureText(rawRef).width + 28;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        roundRect(ctx, centerX - refWidth / 2, currY, refWidth, refTagHeight, 14, true, false);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
        ctx.lineWidth = 1;
        roundRect(ctx, centerX - refWidth / 2, currY, refWidth, refTagHeight, 14, false, true);

        ctx.fillStyle = '#f59e0b';
        ctx.fillText(rawRef, centerX, currY + 19);
        currY += refTagHeight + gap6;
      } else {
        currY += gap6;
      }
    }

    // 7. Deskripsi / Kutipan Renungan
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `italic ${descFontSize}px "Plus Jakarta Sans", sans-serif`;
    descLines.forEach((line, idx) => {
      ctx.fillText(line, centerX, currY + (idx * descLineHeight) + descFontSize * 0.85);
    });

    // 8. Watermark Footer di Dasar Bingkai
    const footerY = height - 74;
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Nasehat Qur\'an & Sunnah · nasehat.onebest.my.id', centerX, footerY);
  }

  function drawCornerStar(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  function downloadQuoteCanvas() {
    const canvas = document.getElementById('quote-canvas');
    const item = STATE.cardItem || STATE.currentModalItem || STATE.items[0];
    if (!canvas || !item) {
      showToast("Pilih nasehat terlebih dahulu", "error");
      return;
    }

    const filename = `nasehat-${item.no}-${sanitizeFilename(item.title)}.png`;

    try {
      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          if (!blob) {
            fallbackDataUrlDownload(canvas, filename);
            return;
          }
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.style.display = 'none';
          link.download = filename;
          link.href = url;
          document.body.appendChild(link);
          link.click();
          setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }, 1000);
          showToast("Gambar berhasil diunduh!", "success");
          if (window.confetti) {
            window.confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
          }
        }, 'image/png');
      } else {
        fallbackDataUrlDownload(canvas, filename);
      }
    } catch (e) {
      fallbackDataUrlDownload(canvas, filename);
    }
  }

  function fallbackDataUrlDownload(canvas, filename) {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.style.display = 'none';
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
      }, 1000);
      showToast("Gambar berhasil diunduh!", "success");
      if (window.confetti) {
        window.confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err) {
      console.error("DataURL download failed:", err);
      openCanvasInNewTab();
    }
  }

  function openCanvasInNewTab() {
    const canvas = document.getElementById('quote-canvas');
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const newTab = window.open();
      if (newTab) {
        newTab.document.write(`
          <!DOCTYPE html>
          <html>
          <head><title>Simpan Gambar Nasehat</title><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
          <body style="margin:0;background:#032015;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:16px;box-sizing:border-box;">
            <img src="${dataUrl}" style="max-width:100%;max-height:85vh;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,0.8);border:2px solid #f59e0b;" alt="Nasehat"/>
            <p style="margin-top:16px;color:#fef08a;font-family:system-ui,sans-serif;font-size:14px;background:rgba(0,0,0,0.6);padding:10px 20px;border-radius:30px;text-align:center;">
              📱 Sentuh & tahan gambar (atau klik kanan) lalu pilih <b>"Simpan Gambar"</b>
            </p>
          </body>
          </html>
        `);
        showToast("Gambar dibuka di tab baru, sentuh & tahan untuk simpan", "info");
      } else {
        showToast("Izinkan pop-up peramban untuk membuka gambar", "error");
      }
    } catch (e) {
      showToast("Gagal membuka gambar", "error");
    }
  }

  // ==================== DIGITAL TASBIH ====================
  function openTasbih() {
    const modal = document.getElementById('tasbih-modal');
    if (modal) {
      modal.classList.remove('hidden');
      requestAnimationFrame(() => modal.classList.remove('opacity-0'));
    }
  }

  function closeTasbih() {
    const modal = document.getElementById('tasbih-modal');
    if (modal) {
      modal.classList.add('opacity-0');
      setTimeout(() => modal.classList.add('hidden'), 280);
    }
  }

  function tapTasbih() {
    STATE.tasbihCount++;
    playTasbihClick();

    if ('vibrate' in navigator) {
      try { navigator.vibrate(25); } catch(e) {}
    }

    const countElem = document.getElementById('tasbih-count');
    if (countElem) {
      countElem.textContent = STATE.tasbihCount;
      countElem.classList.add('scale-110', 'text-amber-300');
      setTimeout(() => countElem.classList.remove('scale-110', 'text-amber-300'), 120);
    }

    // Target reached celebration
    if (STATE.tasbihCount === STATE.tasbihTarget) {
      showToast(`Alhamdulillah! Target ${STATE.tasbihTarget} tercapai 🎉`, 'success');
      if (window.confetti) {
        window.confetti({ particleCount: 40, spread: 60, origin: { y: 0.5 } });
      }
    }
  }

  function resetTasbih() {
    STATE.tasbihCount = 0;
    const countElem = document.getElementById('tasbih-count');
    if (countElem) countElem.textContent = 0;
    showToast("Hitungan tasbih direset", "info");
  }

  function toggleTasbihTarget() {
    STATE.tasbihTarget = STATE.tasbihTarget === 33 ? 99 : 33;
    const label = document.getElementById('tasbih-target-label');
    if (label) label.textContent = STATE.tasbihTarget;
    showToast(`Target diubah ke ${STATE.tasbihTarget}`, 'info');
  }

  // ==================== ADMIN PANEL (CRUD) ====================
  function updateAdminUiState() {
    const btnText = document.getElementById('admin-btn-text');
    if (btnText) {
      btnText.textContent = STATE.isAdminLoggedIn ? 'Panel Admin' : 'Admin';
    }
  }

  function openAdmin() {
    if (STATE.isAdminLoggedIn) {
      openAdminDashboard();
    } else {
      openAdminAuthModal();
    }
  }

  function openAdminAuthModal() {
    const modal = document.getElementById('admin-auth-modal');
    const input = document.getElementById('admin-pin-input');
    const err = document.getElementById('admin-pin-error');
    if (err) err.classList.add('hidden');
    if (input) input.value = '';

    if (modal) {
      modal.classList.remove('hidden');
      requestAnimationFrame(() => modal.classList.remove('opacity-0'));
      setTimeout(() => input && input.focus(), 200);
    }
  }

  function closeAdminAuthModal() {
    const modal = document.getElementById('admin-auth-modal');
    if (modal) {
      modal.classList.add('opacity-0');
      setTimeout(() => modal.classList.add('hidden'), 280);
    }
  }

  function handleAdminLogin(e) {
    e.preventDefault();
    const input = document.getElementById('admin-pin-input');
    const err = document.getElementById('admin-pin-error');
    const entered = (input ? input.value : '').trim();

    if (entered === STATE.adminPin) {
      STATE.isAdminLoggedIn = true;
      sessionStorage.setItem('nasehat_admin_logged', 'true');
      closeAdminAuthModal();
      updateAdminUiState();
      openAdminDashboard();
      showToast("Selamat datang di Admin Panel", "success");
    } else {
      if (err) err.classList.remove('hidden');
    }
  }

  function handleAdminLogout() {
    STATE.isAdminLoggedIn = false;
    sessionStorage.removeItem('nasehat_admin_logged');
    updateAdminUiState();
    closeAdminDashboard();
    showToast("Anda telah keluar dari Admin", "info");
  }

  function openAdminDashboard() {
    const modal = document.getElementById('admin-dashboard-modal');
    if (modal) {
      modal.classList.remove('hidden');
      requestAnimationFrame(() => modal.classList.remove('opacity-0'));
    }
    renderAdminTable();
  }

  function closeAdminDashboard() {
    const modal = document.getElementById('admin-dashboard-modal');
    if (modal) {
      modal.classList.add('opacity-0');
      setTimeout(() => modal.classList.add('hidden'), 280);
    }
  }

  function switchAdminTab(tabName) {
    const views = {
      content: document.getElementById('tab-content-view'),
      backup: document.getElementById('tab-backup-view'),
      settings: document.getElementById('tab-settings-view')
    };

    const buttons = {
      content: document.getElementById('tab-btn-content'),
      backup: document.getElementById('tab-btn-backup'),
      settings: document.getElementById('tab-btn-settings')
    };

    Object.keys(views).forEach(key => {
      if (views[key]) {
        if (key === tabName) {
          views[key].classList.remove('hidden');
        } else {
          views[key].classList.add('hidden');
        }
      }
      if (buttons[key]) {
        if (key === tabName) {
          buttons[key].classList.add('border-amber-400', 'text-amber-300');
          buttons[key].classList.remove('border-transparent', 'text-slate-400');
        } else {
          buttons[key].classList.remove('border-amber-400', 'text-amber-300');
          buttons[key].classList.add('border-transparent', 'text-slate-400');
        }
      }
    });
  }

  function renderAdminTable(filterQuery = '') {
    const tbody = document.getElementById('admin-table-body');
    const countLabel = document.getElementById('admin-list-count');
    if (!tbody) return;

    let list = [...STATE.items];
    if (filterQuery.trim()) {
      const q = filterQuery.toLowerCase();
      list = list.filter(i => (i.title || '').toLowerCase().includes(q) || (i.no || '').includes(q) || (i.seri || '').toLowerCase().includes(q));
    }

    if (countLabel) countLabel.textContent = STATE.items.length;

    let html = '';
    list.forEach(item => {
      const ref = item.verse_ref || item.hadits_ref || '-';
      html += `
        <tr class="hover:bg-white/5 transition-colors">
          <td class="py-3 px-4 font-mono font-bold text-amber-300">#${item.no}</td>
          <td class="py-3 px-4">
            <div class="font-bold text-white text-sm">${escapeHtml(item.title)}</div>
            <div class="text-[11px] text-emerald-400">${escapeHtml(item.seri || item.category || 'Nasehat')}</div>
          </td>
          <td class="py-3 px-4 text-slate-300 font-mono text-[11px]">${escapeHtml(ref)}</td>
          <td class="py-3 px-4 text-center">
            <button onclick="window.NasehatApp.adminToggleFeatured('${item.id}')" class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.featured ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-white/5 text-slate-400 border-white/10'}">
              ${item.featured ? '★ Unggulan' : 'Normal'}
            </button>
          </td>
          <td class="py-3 px-4 text-right space-x-2">
            <button onclick="window.NasehatApp.openAdminEditor('${item.id}')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 text-xs font-semibold">
              Edit
            </button>
            <button onclick="window.NasehatApp.adminDeleteNasehat('${item.id}')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-semibold">
              Hapus
            </button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  }

  function openAdminEditor(id = null) {
    const modal = document.getElementById('admin-form-modal');
    const titleHeader = document.getElementById('form-modal-title');
    const idField = document.getElementById('edit-nasehat-id');

    const inNo = document.getElementById('form-input-no');
    const inSeri = document.getElementById('form-input-seri');
    const inFeatured = document.getElementById('form-input-featured');
    const inTitle = document.getElementById('form-input-title');
    const inDesc = document.getElementById('form-input-desc');
    const inVerseAr = document.getElementById('form-input-verse-ar');
    const inVerseRef = document.getElementById('form-input-verse-ref');
    const inHaditsAr = document.getElementById('form-input-hadits-ar');
    const inHaditsRef = document.getElementById('form-input-hadits-ref');
    const inDoaAr = document.getElementById('form-input-doa-ar');
    const inParagraphs = document.getElementById('form-input-paragraphs');

    if (id) {
      // Edit existing
      const item = STATE.items.find(i => i.id === id);
      if (!item) return;

      idField.value = item.id;
      titleHeader.innerHTML = `<i data-lucide="edit-3" class="w-5 h-5 text-amber-400"></i> Edit Nasehat #${item.no}`;
      inNo.value = item.no || '';
      inSeri.value = item.seri || item.category || '';
      inFeatured.checked = !!item.featured;
      inTitle.value = item.title || '';
      inDesc.value = item.desc || '';
      inVerseAr.value = item.verse_arabic || '';
      inVerseRef.value = item.verse_ref || '';
      inHaditsAr.value = item.hadits_arabic || '';
      inHaditsRef.value = item.hadits_ref || '';
      inDoaAr.value = item.doa_arabic || '';
      inParagraphs.value = (item.paragraphs || []).join('\n\n');
    } else {
      // Create new
      idField.value = '';
      titleHeader.innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5 text-amber-400"></i> Tambah Nasehat Baru`;
      const nextNo = (STATE.items.length + 1).toString().padStart(2, '0');
      inNo.value = nextNo;
      inSeri.value = 'Seri Adab';
      inFeatured.checked = false;
      inTitle.value = '';
      inDesc.value = '';
      inVerseAr.value = '';
      inVerseRef.value = '';
      inHaditsAr.value = '';
      inHaditsRef.value = '';
      inDoaAr.value = '';
      inParagraphs.value = '';
    }

    if (modal) {
      modal.classList.remove('hidden');
      requestAnimationFrame(() => modal.classList.remove('opacity-0'));
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function closeAdminEditor() {
    const modal = document.getElementById('admin-form-modal');
    if (modal) {
      modal.classList.add('opacity-0');
      setTimeout(() => modal.classList.add('hidden'), 280);
    }
  }

  function handleSaveNasehat(e) {
    e.preventDefault();
    const idField = document.getElementById('edit-nasehat-id');
    const isEdit = idField && idField.value;

    const no = (document.getElementById('form-input-no').value || '').trim();
    const seri = (document.getElementById('form-input-seri').value || '').trim();
    const featured = document.getElementById('form-input-featured').checked;
    const title = (document.getElementById('form-input-title').value || '').trim();
    const desc = (document.getElementById('form-input-desc').value || '').trim();
    const verse_arabic = (document.getElementById('form-input-verse-ar').value || '').trim();
    const verse_ref = (document.getElementById('form-input-verse-ref').value || '').trim();
    const hadits_arabic = (document.getElementById('form-input-hadits-ar').value || '').trim();
    const hadits_ref = (document.getElementById('form-input-hadits-ref').value || '').trim();
    const doa_arabic = (document.getElementById('form-input-doa-ar').value || '').trim();
    const pRaw = document.getElementById('form-input-paragraphs').value || '';
    const paragraphs = pRaw.split(/\n\s*\n/).map(p => p.trim()).filter(p => p.length > 0);

    const category = seri.replace('Seri ', '').trim();

    if (isEdit) {
      const idx = STATE.items.findIndex(i => i.id === idField.value);
      if (idx !== -1) {
        STATE.items[idx] = {
          ...STATE.items[idx],
          no,
          seri,
          category,
          featured,
          title,
          desc,
          verse_arabic,
          verse_ref,
          hadits_arabic,
          hadits_ref,
          doa_arabic,
          paragraphs
        };
        showToast(`Nasehat #${no} berhasil diperbarui!`, 'success');
      }
    } else {
      const newId = `nasehat-${parseInt(no, 10) || (STATE.items.length + 1)}`;
      const newItem = {
        id: newId,
        no,
        seri,
        category,
        featured,
        title,
        desc,
        verse_arabic,
        verse_ref,
        hadits_arabic,
        hadits_ref,
        doa_arabic,
        paragraphs,
        created_at: new Date().toISOString()
      };
      STATE.items.push(newItem);
      showToast(`Nasehat #${no} berhasil ditambahkan!`, 'success');
    }

    saveData();
    saveToServer();
    closeAdminEditor();
    renderAdminTable();
    renderCards();
    renderCategoryTabs();
  }

  function adminDeleteNasehat(id) {
    const item = STATE.items.find(i => i.id === id);
    if (!item) return;

    if (confirm(`Yakin ingin menghapus Nasehat #${item.no}: "${item.title}"?`)) {
      STATE.items = STATE.items.filter(i => i.id !== id);
      STATE.favorites.delete(id);
      saveData();
      saveFavorites();
      saveToServer();
      renderAdminTable();
      renderCards();
      renderCategoryTabs();
      showToast(`Nasehat #${item.no} telah dihapus`, 'info');
    }
  }

  function adminToggleFeatured(id) {
    const item = STATE.items.find(i => i.id === id);
    if (!item) return;
    item.featured = !item.featured;
    saveData();
    saveToServer();
    renderAdminTable();
    renderCards();
    showToast(`Status #${item.no} diubah`, 'info');
  }

  function adminExportJson() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(STATE.items, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `nasehat_backup_${new Date().toISOString().slice(0,10)}.json`);
    dlAnchor.click();
    showToast("Cadangan file JSON berhasil diunduh!", "success");
  }

  function adminImportJson(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (Array.isArray(imported) && imported.length > 0) {
          STATE.items = imported;
          saveData();
          saveToServer();
          renderAdminTable();
          renderCards();
          renderCategoryTabs();
          showToast(`Berhasil memulihkan ${imported.length} nasehat!`, 'success');
        } else {
          showToast("Format file JSON tidak valid", 'error');
        }
      } catch (err) {
        showToast("Gagal membaca file JSON", 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function adminResetDefault() {
    if (confirm("Apakah Anda yakin ingin mereset seluruh data kembali ke 32 nasehat asli dari awal? Semua perubahan akan digantikan.")) {
      if (typeof INITIAL_NASEHAT_DATA !== 'undefined') {
        STATE.items = JSON.parse(JSON.stringify(INITIAL_NASEHAT_DATA));
        saveData();
        saveToServer();
        renderAdminTable();
        renderCards();
        renderCategoryTabs();
        showToast("Data nasehat berhasil direset ke 32 nasehat asli!", "success");
      }
    }
  }

  function handleSaveSettings(e) {
    e.preventDefault();
    const pin1 = (document.getElementById('admin-new-pin').value || '').trim();
    const pin2 = (document.getElementById('admin-confirm-pin').value || '').trim();

    if (pin1.length < 4) {
      showToast("PIN minimal harus 4 karakter!", "error");
      return;
    }
    if (pin1 !== pin2) {
      showToast("Konfirmasi PIN tidak cocok!", "error");
      return;
    }

    const oldPin = STATE.adminPin;
    STATE.adminPin = pin1;
    localStorage.setItem('nasehat_admin_pin', pin1);
    document.getElementById('admin-new-pin').value = '';
    document.getElementById('admin-confirm-pin').value = '';

    // Update PIN to server
    fetch('/api/change-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPin: oldPin, newPin: pin1 })
    }).catch(() => {});

    showToast("PIN Admin berhasil diubah!", "success");
  }

  // ==================== EVENT LISTENERS ====================
  function setupEventListeners() {
    // Global Search
    const searchInput = document.getElementById('global-search');
    const searchMobile = document.getElementById('global-search-mobile');
    const clearBtn = document.getElementById('search-clear-btn');

    const handleSearch = (val) => {
      STATE.searchQuery = val;
      if (clearBtn) {
        if (val) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
      }
      renderCards();
    };

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        handleSearch(e.target.value);
        if (searchMobile) searchMobile.value = e.target.value;
      });
    }

    if (searchMobile) {
      searchMobile.addEventListener('input', (e) => {
        handleSearch(e.target.value);
        if (searchInput) searchInput.value = e.target.value;
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        if (searchMobile) searchMobile.value = '';
        handleSearch('');
      });
    }

    const resetFilterBtn = document.getElementById('reset-filter-btn');
    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => {
        STATE.activeCategory = 'semua';
        STATE.searchQuery = '';
        if (searchInput) searchInput.value = '';
        if (searchMobile) searchMobile.value = '';
        renderCategoryTabs();
        renderCards();
      });
    }

    // Sort Selector
    const sortSel = document.getElementById('sort-selector');
    if (sortSel) {
      sortSel.addEventListener('change', (e) => {
        STATE.sortMode = e.target.value;
        renderCards();
      });
    }

    // View Mode (Grid / List)
    const viewGrid = document.getElementById('view-grid-btn');
    const viewList = document.getElementById('view-list-btn');
    if (viewGrid && viewList) {
      viewGrid.addEventListener('click', () => {
        STATE.viewMode = 'grid';
        viewGrid.className = 'p-1.5 rounded-lg bg-amber-500/30 text-amber-300 transition-all';
        viewList.className = 'p-1.5 rounded-lg text-slate-400 hover:text-white transition-all';
        renderCards();
      });
      viewList.addEventListener('click', () => {
        STATE.viewMode = 'list';
        viewList.className = 'p-1.5 rounded-lg bg-amber-500/30 text-amber-300 transition-all';
        viewGrid.className = 'p-1.5 rounded-lg text-slate-400 hover:text-white transition-all';
        renderCards();
      });
    }

    // Theme Modal Triggers
    const themeBtn = document.getElementById('theme-menu-btn');
    const themeModal = document.getElementById('theme-modal');
    const themeClose = document.getElementById('theme-close-btn');
    const themeSave = document.getElementById('theme-save-btn');

    if (themeBtn && themeModal) {
      themeBtn.addEventListener('click', () => {
        themeModal.classList.remove('hidden');
        requestAnimationFrame(() => themeModal.classList.remove('opacity-0'));
      });
    }
    if (themeClose && themeModal) {
      themeClose.addEventListener('click', () => {
        themeModal.classList.add('opacity-0');
        setTimeout(() => themeModal.classList.add('hidden'), 280);
      });
    }
    if (themeSave && themeModal) {
      themeSave.addEventListener('click', () => {
        themeModal.classList.add('opacity-0');
        setTimeout(() => themeModal.classList.add('hidden'), 280);
        showToast("Tema & corak diterapkan!", "success");
      });
    }

    // Theme and Pattern choice buttons inside modal
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
      btn.addEventListener('click', () => setTheme(btn.getAttribute('data-set-theme')));
    });

    document.querySelectorAll('[data-set-pattern]').forEach(btn => {
      btn.addEventListener('click', () => setPattern(btn.getAttribute('data-set-pattern')));
    });

    const opacityRange = document.getElementById('pattern-opacity-range');
    if (opacityRange) {
      opacityRange.addEventListener('input', (e) => setPatternOpacity(e.target.value));
    }

    // Bookmark / Favorites Toggle in Header
    const favNavBtn = document.getElementById('favorites-toggle-btn');
    if (favNavBtn) {
      favNavBtn.addEventListener('click', () => {
        STATE.activeCategory = STATE.activeCategory === 'favorit' ? 'semua' : 'favorit';
        renderCategoryTabs();
        renderCards();
        const section = document.getElementById('daftar-nasehat');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Daily Actions
    const shuffleBtn = document.getElementById('shuffle-daily-btn');
    if (shuffleBtn) shuffleBtn.addEventListener('click', selectRandomDaily);

    const dailyReadBtn = document.getElementById('daily-read-btn');
    if (dailyReadBtn) {
      dailyReadBtn.addEventListener('click', () => {
        const item = STATE.items[STATE.currentDailyIndex];
        if (item) openReader(item.id);
      });
    }

    const dailyCopyBtn = document.getElementById('daily-copy-btn');
    if (dailyCopyBtn) {
      dailyCopyBtn.addEventListener('click', () => {
        const item = STATE.items[STATE.currentDailyIndex];
        if (item) copyQuickQuote(item.id);
      });
    }

    const dailyShareBtn = document.getElementById('daily-share-btn');
    if (dailyShareBtn) {
      dailyShareBtn.addEventListener('click', () => {
        const item = STATE.items[STATE.currentDailyIndex];
        if (item) shareToWhatsApp(item.id);
      });
    }

    const dailyCardGenBtn = document.getElementById('daily-card-gen-btn');
    if (dailyCardGenBtn) {
      dailyCardGenBtn.addEventListener('click', () => {
        const item = STATE.items[STATE.currentDailyIndex];
        if (item) openCardGenerator(item.id);
      });
    }

    // Reading Modal Controls
    const modalClose = document.getElementById('modal-close-btn');
    if (modalClose) modalClose.addEventListener('click', closeReader);

    const modalPrev = document.getElementById('modal-prev-btn');
    if (modalPrev) modalPrev.addEventListener('click', () => navigateModal(-1));

    const modalNext = document.getElementById('modal-next-btn');
    if (modalNext) modalNext.addEventListener('click', () => navigateModal(1));

    const fontDec = document.getElementById('font-decrease-btn');
    if (fontDec) fontDec.addEventListener('click', () => adjustFontSize(-1));

    const fontInc = document.getElementById('font-increase-btn');
    if (fontInc) fontInc.addEventListener('click', () => adjustFontSize(1));

    const modalAudio = document.getElementById('modal-audio-btn');
    if (modalAudio) modalAudio.addEventListener('click', playPeacefulChime);

    const modalFav = document.getElementById('modal-fav-btn');
    if (modalFav) {
      modalFav.addEventListener('click', () => {
        if (STATE.currentModalItem) toggleFavorite(STATE.currentModalItem.id);
      });
    }

    const modalCopyWa = document.getElementById('modal-copy-wa-btn');
    if (modalCopyWa) {
      modalCopyWa.addEventListener('click', () => {
        if (STATE.currentModalItem) copyQuickQuote(STATE.currentModalItem.id);
      });
    }

    const modalGen = document.getElementById('modal-gen-card-btn');
    if (modalGen) {
      modalGen.addEventListener('click', () => {
        if (STATE.currentModalItem) {
          const targetId = STATE.currentModalItem.id;
          closeReader();
          openCardGenerator(targetId);
        }
      });
    }

    // Quote Image Generator Modal
    const genClose = document.getElementById('gen-close-btn');
    if (genClose) genClose.addEventListener('click', closeCardGenerator);

    const dlCanvas = document.getElementById('download-canvas-btn');
    if (dlCanvas) dlCanvas.addEventListener('click', downloadQuoteCanvas);

    const openNewTabBtn = document.getElementById('open-canvas-newtab-btn');
    if (openNewTabBtn) openNewTabBtn.addEventListener('click', openCanvasInNewTab);

    const ratioSquare = document.getElementById('ratio-square-btn');
    const ratioStory = document.getElementById('ratio-story-btn');
    if (ratioSquare && ratioStory) {
      ratioSquare.addEventListener('click', () => {
        STATE.canvasRatio = '1:1';
        ratioSquare.className = 'py-2 rounded-xl border border-amber-500 bg-amber-500/20 text-amber-300 text-xs font-bold';
        ratioStory.className = 'py-2 rounded-xl border border-white/15 bg-white/5 text-slate-300 text-xs font-bold hover:bg-white/10';
        renderQuoteCanvas();
      });
      ratioStory.addEventListener('click', () => {
        STATE.canvasRatio = '9:16';
        ratioStory.className = 'py-2 rounded-xl border border-amber-500 bg-amber-500/20 text-amber-300 text-xs font-bold';
        ratioSquare.className = 'py-2 rounded-xl border border-white/15 bg-white/5 text-slate-300 text-xs font-bold hover:bg-white/10';
        renderQuoteCanvas();
      });
    }

    document.querySelectorAll('.img-theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        STATE.canvasTheme = btn.getAttribute('data-img-theme');
        document.querySelectorAll('.img-theme-btn').forEach(b => b.classList.remove('border-2', 'border-amber-400'));
        btn.classList.add('border-2', 'border-amber-400');
        renderQuoteCanvas();
      });
    });

    // Digital Tasbih Controls
    const tasbihOpen = document.getElementById('tasbih-open-btn');
    const tasbihClose = document.getElementById('tasbih-close-btn');
    const tasbihTap = document.getElementById('tasbih-tap-btn');
    const tasbihReset = document.getElementById('tasbih-reset-btn');
    const tasbihTargetBtn = document.getElementById('tasbih-change-target-btn');
    const tasbihSelect = document.getElementById('tasbih-phrase-select');

    if (tasbihOpen) tasbihOpen.addEventListener('click', openTasbih);
    if (tasbihClose) tasbihClose.addEventListener('click', closeTasbih);
    if (tasbihTap) tasbihTap.addEventListener('click', tapTasbih);
    if (tasbihReset) tasbihReset.addEventListener('click', resetTasbih);
    if (tasbihTargetBtn) tasbihTargetBtn.addEventListener('click', toggleTasbihTarget);

    if (tasbihSelect) {
      tasbihSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        STATE.tasbihPhrase = val;
        const ar = document.getElementById('tasbih-display-arabic');
        if (ar) ar.textContent = val;
      });
    }

    // Doa Kafaratul Majelis Copy
    const kafaratBtn = document.getElementById('copy-kafarat-btn');
    if (kafaratBtn) {
      kafaratBtn.addEventListener('click', () => {
        const text = "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ\n\n“Maha Suci Engkau ya Allah, dan dengan memuji-Mu aku bersaksi bahwa tidak ada sesembahan yang berhak disembah kecuali Engkau. Aku memohon ampun kepada-Mu dan bertaubat kepada-Mu.” (HR. At-Tirmidzi & Abu Dawud)";
        navigator.clipboard.writeText(text).then(() => {
          showToast("Doa Kafaratul Majelis disalin!", "success");
        });
      });
    }

    // Admin Panel Triggers
    const adminBtn = document.getElementById('admin-login-btn');
    const footerAdmin = document.getElementById('footer-admin-link');
    const authClose = document.getElementById('auth-close-btn');
    const authForm = document.getElementById('admin-auth-form');
    const adminClose = document.getElementById('admin-close-modal-btn');
    const adminLogout = document.getElementById('admin-logout-btn');

    if (adminBtn) adminBtn.addEventListener('click', openAdmin);
    if (footerAdmin) {
      footerAdmin.addEventListener('click', (e) => {
        e.preventDefault();
        openAdmin();
      });
    }
    if (authClose) authClose.addEventListener('click', closeAdminAuthModal);
    if (authForm) authForm.addEventListener('submit', handleAdminLogin);
    if (adminClose) adminClose.addEventListener('click', closeAdminDashboard);
    if (adminLogout) adminLogout.addEventListener('click', handleAdminLogout);

    // Admin Tabs
    const tabContent = document.getElementById('tab-btn-content');
    const tabBackup = document.getElementById('tab-btn-backup');
    const tabSettings = document.getElementById('tab-btn-settings');

    if (tabContent) tabContent.addEventListener('click', () => switchAdminTab('content'));
    if (tabBackup) tabBackup.addEventListener('click', () => switchAdminTab('backup'));
    if (tabSettings) tabSettings.addEventListener('click', () => switchAdminTab('settings'));

    // Admin Search
    const adminSearch = document.getElementById('admin-search-input');
    if (adminSearch) {
      adminSearch.addEventListener('input', (e) => renderAdminTable(e.target.value));
    }

    // Admin Add New
    const adminAdd = document.getElementById('admin-add-new-btn');
    if (adminAdd) adminAdd.addEventListener('click', () => openAdminEditor());

    const adminFormClose = document.getElementById('admin-form-close-btn');
    const adminFormCancel = document.getElementById('admin-form-cancel-btn');
    if (adminFormClose) adminFormClose.addEventListener('click', closeAdminEditor);
    if (adminFormCancel) adminFormCancel.addEventListener('click', closeAdminEditor);

    const editorForm = document.getElementById('nasehat-editor-form');
    if (editorForm) editorForm.addEventListener('submit', handleSaveNasehat);

    // Admin Backup & Restore
    const exportBtn = document.getElementById('admin-export-json-btn');
    if (exportBtn) exportBtn.addEventListener('click', adminExportJson);

    const importBtn = document.getElementById('admin-import-json-btn');
    const fileInput = document.getElementById('admin-import-file-input');
    if (importBtn && fileInput) {
      importBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', adminImportJson);
    }

    const resetDefaultBtn = document.getElementById('admin-reset-default-btn');
    if (resetDefaultBtn) resetDefaultBtn.addEventListener('click', adminResetDefault);

    const settingsForm = document.getElementById('admin-settings-form');
    if (settingsForm) settingsForm.addEventListener('submit', handleSaveSettings);

    // Keyboard Shortcuts (Esc to close open modals)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeReader();
        closeCardGenerator();
        closeTasbih();
        closeAdminAuthModal();
        closeAdminEditor();
      }
    });
  }

  // ==================== HELPER UTILITIES ====================
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function sanitizeFilename(name) {
    return (name || 'nasehat').toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 30);
  }

  // ==================== EXPOSE GLOBAL API ====================
  window.NasehatApp = {
    openReader,
    closeReader,
    copyQuickQuote,
    shareToWhatsApp,
    toggleFavorite,
    openCardGenerator,
    adminToggleFeatured,
    openAdminEditor,
    adminDeleteNasehat
  };

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
