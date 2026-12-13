(() => {
  const THEME_KEY = 'tgnav_theme';
  const CLICK_STATS_KEY = 'tgnav_outbound_clicks_v1';

  /* ---------- 1. 明暗主题切换 ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'dark' ? '切换浅色主题' : '切换深色主题');
      themeBtn.setAttribute('title', theme === 'dark' ? '切换浅色主题' : '切换深色主题');
      themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  }

  applyTheme(getPreferredTheme());

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  /* ---------- 2. Toast 提示 ---------- */
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById('tgnav-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tgnav-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* ---------- 3. 热门搜索词一键复制 ---------- */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }

  document.querySelectorAll('[data-copy-keyword]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const kw = btn.getAttribute('data-copy-keyword') || '';
      if (!kw) return;
      try {
        await copyText(kw);
        btn.classList.add('copied');
        setTimeout(() => btn.classList.remove('copied'), 1200);
        showToast(`已复制「${kw}」，可前往快搜或 SOSO 粘贴搜索`);
      } catch {
        showToast(`请手动复制关键词：${kw}`);
      }
      // 同步填入站内即时搜索框，方便同时查看本站收录内容
      const searchInput = document.getElementById('instant-search');
      if (searchInput) {
        searchInput.value = kw;
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  });

  /* ---------- 4. 站内即时搜索 + 分类筛选 ---------- */
  const searchInput = document.getElementById('instant-search');
  const clearBtn = document.getElementById('search-clear');
  const statusEl = document.getElementById('search-status');
  const emptyStateEl = document.getElementById('search-empty');
  const searchableCards = [...document.querySelectorAll('[data-searchable]')];
  const tabBtns = [...document.querySelectorAll('[data-category-tab]')];
  let activeCategory = 'all';

  function applyFilters() {
    if (!searchableCards.length) return;
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const terms = query ? query.split(/\s+/).filter(Boolean) : [];
    let visibleCount = 0;

    searchableCards.forEach((card) => {
      const text = (card.getAttribute('data-search-text') || card.textContent || '').toLowerCase();
      const cardCat = card.getAttribute('data-category') || '';
      const isDirectoryCard = card.hasAttribute('data-directory-card');

      const matchesQuery = terms.every((t) => text.includes(t));
      const matchesCategory =
        !isDirectoryCard || activeCategory === 'all' || cardCat === activeCategory;

      const visible = matchesQuery && matchesCategory;
      card.classList.toggle('is-hidden', !visible);
      if (visible) visibleCount++;
    });

    if (clearBtn) {
      clearBtn.classList.toggle('visible', query.length > 0);
    }

    if (statusEl) {
      if (query) {
        statusEl.textContent = `已找到 ${visibleCount} 项与「${searchInput.value.trim()}」相关的内容`;
      } else if (activeCategory !== 'all') {
        const activeTab = tabBtns.find((b) => b.getAttribute('data-category-tab') === activeCategory);
        statusEl.textContent = `当前分类：${activeTab ? activeTab.textContent.trim() : activeCategory}`;
      } else {
        statusEl.textContent = '支持按关键词实时检索搜索引擎、汉化包、精选频道、指南与每日资讯（按 / 聚焦）';
      }
    }

    if (emptyStateEl) {
      emptyStateEl.classList.toggle('visible', visibleCount === 0);
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);

    // 支持 ?q= 网址参数直达（配合 WebSite SearchAction JSON-LD）
    const urlQ = new URLSearchParams(window.location.search).get('q');
    if (urlQ) {
      searchInput.value = urlQ;
      applyFilters();
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== searchInput && !/input|textarea/i.test(document.activeElement?.tagName || '')) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = '';
        applyFilters();
        searchInput.blur();
      }
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      activeCategory = 'all';
      tabBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-category-tab') === 'all'));
      applyFilters();
      searchInput.focus();
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-category-tab') || 'all';
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      applyFilters();
    });
  });

  /* ---------- 5. 外链点击统计（LocalStorage + 实时展示 + Beacon 扩展点） ---------- */
  function readClickStats() {
    try {
      const raw = localStorage.getItem(CLICK_STATS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object' && parsed.byId) return parsed;
    } catch {
      // ignore storage errors
    }
    return { total: 0, byId: {}, byCategory: {}, lastClickAt: null };
  }

  function saveClickStats(stats) {
    try {
      localStorage.setItem(CLICK_STATS_KEY, JSON.stringify(stats));
    } catch {
      // ignore quota/private mode errors
    }
  }

  function renderClickStats() {
    const stats = readClickStats();
    const totalEl = document.getElementById('outbound-total-count');
    if (totalEl) {
      totalEl.textContent = String(stats.total || 0);
    }

    document.querySelectorAll('[data-click-count-for]').forEach((el) => {
      const id = el.getAttribute('data-click-count-for');
      const count = stats.byId[id] || 0;
      el.textContent = count > 0 ? `本机已点击 ${count} 次` : '直达官方入口';
    });
  }

  function recordOutboundClick(linkEl) {
    const id = linkEl.getAttribute('data-track-id') || linkEl.href;
    const category = linkEl.getAttribute('data-track-category') || 'outbound';
    const label = linkEl.getAttribute('data-track-label') || linkEl.textContent.trim();
    const href = linkEl.href;

    const stats = readClickStats();
    stats.total = (stats.total || 0) + 1;
    stats.byId[id] = (stats.byId[id] || 0) + 1;
    stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;
    stats.lastClickAt = new Date().toISOString();
    saveClickStats(stats);
    renderClickStats();

    const payload = {
      event: 'outbound_click',
      id,
      category,
      label,
      href,
      path: window.location.pathname,
      ts: stats.lastClickAt,
    };

    window.dispatchEvent(new CustomEvent('tgnav:outbound', { detail: payload }));

    // 兼容未来按需接入 Plausible / Umami / GA4 / 自建 Beacon 接口
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'outbound_click', {
        event_category: category,
        event_label: label,
        link_url: href,
      });
    }
    if (window.TGNAV_ANALYTICS_ENDPOINT && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(
          window.TGNAV_ANALYTICS_ENDPOINT,
          new Blob([JSON.stringify(payload)], { type: 'application/json' })
        );
      } catch {
        // ignore beacon errors
      }
    }
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-track-id]');
    if (link) {
      recordOutboundClick(link);
    }
  });

  const resetStatsBtn = document.getElementById('reset-click-stats');
  if (resetStatsBtn) {
    resetStatsBtn.addEventListener('click', () => {
      localStorage.removeItem(CLICK_STATS_KEY);
      renderClickStats();
      showToast('已清空本机外链点击统计记录');
    });
  }

  renderClickStats();
})();
