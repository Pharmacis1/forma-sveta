(() => {
  const cfg = window.FORMA_SVETA_CONFIG;
  const store = window.FormaSvetaStore;
  if (!cfg || !store) return;

  const PAGE_SIZE = 9;

  const filterState = {
    category: 'all',
    query: '',
    inStockOnly: false,
    minPrice: 2400,
    maxPrice: 48000,
    kelvins: [],
    finishes: [],
    wattRanges: [],
    ips: [],
    badgeFilter: '',
    sort: 'popular',
    view: 'grid',
    page: 1
  };

  const els = {
    categoryTabs: document.getElementById('category-tabs'),
    breadcrumbs: document.getElementById('catalog-breadcrumbs'),
    h1: document.getElementById('catalog-h1'),
    foundCounter: document.getElementById('found-counter'),
    activeChips: document.getElementById('active-filters-list'),
    sortSelect: document.getElementById('sort-select'),
    viewGridBtn: document.getElementById('view-grid-btn'),
    viewListBtn: document.getElementById('view-list-btn'),
    filterSidebar: document.getElementById('filter-sidebar'),
    mobileFilterBtn: document.getElementById('mobile-filter-toggle'),
    inStockToggle: document.getElementById('in-stock-toggle'),
    priceMinInput: document.getElementById('price-min-input'),
    priceMaxInput: document.getElementById('price-max-input'),
    priceMaxSlider: document.getElementById('price-max-slider'),
    sidebarApplyBtn: document.getElementById('sidebar-apply-btn'),
    grid: document.getElementById('product-grid'),
    pagination: document.getElementById('pagination-bar'),
    searchInput: document.getElementById('catalog-search'),
    clearSearchBtn: document.getElementById('clear-search-btn')
  };

  function hydrateFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    if (cat && cfg.categories.some((c) => c.id === cat)) {
      filterState.category = cat;
    }
    const q = params.get('q');
    if (q) {
      filterState.query = q.trim();
      if (els.searchInput) els.searchInput.value = filterState.query;
      if (els.clearSearchBtn) els.clearSearchBtn.hidden = false;
    }
    const ip = params.get('ip');
    if (ip) filterState.ips = [ip];
    const kelvin = params.get('kelvin');
    if (kelvin) filterState.kelvins = [kelvin];
    const finish = params.get('finish');
    if (finish) filterState.finishes = [finish];
    const badge = params.get('badge');
    if (badge) filterState.badgeFilter = badge;
    if (params.get('instock') === '1') filterState.inStockOnly = true;
  }

  function syncSidebarInputs() {
    if (els.inStockToggle) {
      els.inStockToggle.setAttribute('aria-checked', String(filterState.inStockOnly));
    }
    if (els.priceMinInput) els.priceMinInput.value = String(filterState.minPrice);
    if (els.priceMaxInput) els.priceMaxInput.value = String(filterState.maxPrice);
    if (els.priceMaxSlider) els.priceMaxSlider.value = String(Math.min(48000, filterState.maxPrice));

    document.querySelectorAll('.kelvin-chip').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(filterState.kelvins.includes(btn.dataset.kelvin)));
    });
    document.querySelectorAll('.finish-check').forEach((chk) => {
      chk.checked = filterState.finishes.includes(chk.value);
    });
    document.querySelectorAll('.watt-check').forEach((chk) => {
      chk.checked = filterState.wattRanges.includes(chk.value);
    });
    document.querySelectorAll('.ip-check').forEach((chk) => {
      chk.checked = filterState.ips.includes(chk.value);
    });
  }

  function matchesWatt(wattage, ranges) {
    if (!ranges.length) return true;
    const w = Number(wattage) || 0;
    return ranges.some((r) => {
      if (r === 'low') return w > 0 && w <= 10;
      if (r === 'mid') return w > 10 && w <= 20;
      if (r === 'high') return w > 20;
      return false;
    });
  }

  function getFilteredProducts() {
    const visible = store.getVisibleProducts();
    const q = filterState.query.toLowerCase();

    const filtered = visible.filter((p) => {
      if (filterState.category !== 'all' && p.category !== filterState.category) return false;
      if (filterState.inStockOnly && p.stock <= 0) return false;
      if (p.price < filterState.minPrice || p.price > filterState.maxPrice) return false;
      if (filterState.kelvins.length && !filterState.kelvins.includes(p.kelvin)) return false;
      if (filterState.finishes.length && !filterState.finishes.includes(p.finish)) return false;
      if (!matchesWatt(p.wattage, filterState.wattRanges)) return false;
      if (filterState.ips.length && !filterState.ips.includes(p.ip)) return false;
      if (filterState.badgeFilter === 'hit' && p.badge !== 'Хит') return false;
      if (filterState.badgeFilter === 'sale' && !p.badge.includes('%')) return false;
      if (q) {
        const hay = `${p.sku} ${p.name} ${p.series} ${p.categoryName} ${p.kelvin} ${p.finish} ${p.ip}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (filterState.sort === 'price-asc') return a.price - b.price;
      if (filterState.sort === 'price-desc') return b.price - a.price;
      if (filterState.sort === 'stock') return b.stock - a.stock;
      return (b.popularity || 0) - (a.popularity || 0);
    });

    return filtered;
  }

  function renderCategoryTabs() {
    const visible = store.getVisibleProducts();
    const counts = {};
    visible.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    els.categoryTabs.innerHTML = cfg.categories.map((cat) => {
      const cnt = cat.id === 'all' ? visible.length : (counts[cat.id] || 0);
      const active = filterState.category === cat.id;
      return `
        <button type="button" data-cat="${store.escapeHtml(cat.id)}" class="cat-tab ${active ? 'is-active' : ''}">
          <span>${store.escapeHtml(cat.label)}</span>
          <span class="cat-tab-count tabular-nums">(${cnt})</span>
        </button>
      `;
    }).join('');

    els.categoryTabs.querySelectorAll('.cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.category = btn.dataset.cat;
        filterState.page = 1;
        renderAll();
      });
    });
  }

  function renderHeaderMeta(totalCount) {
    const catObj = cfg.categories.find((c) => c.id === filterState.category) || cfg.categories[0];
    const title = filterState.category === 'all' ? 'Каталог освещения' : catObj.label;

    if (els.h1) els.h1.textContent = title;
    if (els.foundCounter) els.foundCounter.textContent = `Найдено ${store.productWord(totalCount)}`;
    if (els.sidebarApplyBtn) els.sidebarApplyBtn.textContent = `Показать ${store.productWord(totalCount)}`;

    if (els.breadcrumbs) {
      const parts = [
        '<a href="index.html">Главная</a>',
        '<span class="sep" aria-hidden="true">/</span>',
        filterState.category === 'all'
          ? '<span class="current">Каталог</span>'
          : `<a href="index.html">Каталог</a><span class="sep" aria-hidden="true">/</span><span class="current">${store.escapeHtml(catObj.label)}</span>`
      ];
      els.breadcrumbs.innerHTML = parts.join('');
    }
  }

  function renderActiveChips() {
    const chips = [];
    if (filterState.query) chips.push({ key: 'query', val: filterState.query, label: `Поиск: «${filterState.query}»` });
    if (filterState.inStockOnly) chips.push({ key: 'inStockOnly', val: '', label: 'В наличии' });
    if (filterState.minPrice > 2400 || filterState.maxPrice < 48000) {
      chips.push({ key: 'price', val: '', label: `${store.formatRub(filterState.minPrice)} - ${store.formatRub(filterState.maxPrice)}` });
    }
    filterState.kelvins.forEach((k) => chips.push({ key: 'kelvin', val: k, label: k }));
    filterState.finishes.forEach((f) => chips.push({ key: 'finish', val: f, label: f }));
    filterState.wattRanges.forEach((w) => {
      const lbl = w === 'low' ? 'до 10 Вт' : (w === 'mid' ? '10-20 Вт' : 'от 20 Вт');
      chips.push({ key: 'watt', val: w, label: lbl });
    });
    filterState.ips.forEach((ip) => chips.push({ key: 'ip', val: ip, label: ip }));
    if (filterState.badgeFilter) {
      chips.push({ key: 'badge', val: '', label: filterState.badgeFilter === 'hit' ? 'Хиты продаж' : 'Скидки' });
    }

    if (!chips.length) {
      els.activeChips.innerHTML = '<span style="font-size:13px;color:var(--on-surface-variant)">Фильтры не выбраны: показаны актуальные позиции каталога</span>';
      return;
    }

    els.activeChips.innerHTML = chips.map((c) => `
      <span class="active-chip">
        <span>${store.escapeHtml(c.label)}</span>
        <button type="button" class="active-chip-remove" data-key="${store.escapeHtml(c.key)}" data-val="${store.escapeHtml(c.val)}" aria-label="Убрать фильтр ${store.escapeHtml(c.label)}">
          ${store.ICONS.close}
        </button>
      </span>
    `).join('') + '<button id="reset-all-filters" type="button" class="reset-link-btn">Сбросить все</button>';

    els.activeChips.querySelectorAll('.active-chip-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { key, val } = btn.dataset;
        if (key === 'query') {
          filterState.query = '';
          if (els.searchInput) els.searchInput.value = '';
          if (els.clearSearchBtn) els.clearSearchBtn.hidden = true;
        } else if (key === 'inStockOnly') {
          filterState.inStockOnly = false;
        } else if (key === 'price') {
          filterState.minPrice = 2400;
          filterState.maxPrice = 48000;
        } else if (key === 'kelvin') {
          filterState.kelvins = filterState.kelvins.filter((x) => x !== val);
        } else if (key === 'finish') {
          filterState.finishes = filterState.finishes.filter((x) => x !== val);
        } else if (key === 'watt') {
          filterState.wattRanges = filterState.wattRanges.filter((x) => x !== val);
        } else if (key === 'ip') {
          filterState.ips = filterState.ips.filter((x) => x !== val);
        } else if (key === 'badge') {
          filterState.badgeFilter = '';
        }
        filterState.page = 1;
        syncSidebarInputs();
        renderAll();
      });
    });

    document.getElementById('reset-all-filters')?.addEventListener('click', resetFilters);
  }

  function resetFilters() {
    filterState.category = 'all';
    filterState.query = '';
    filterState.inStockOnly = false;
    filterState.minPrice = 2400;
    filterState.maxPrice = 48000;
    filterState.kelvins = [];
    filterState.finishes = [];
    filterState.wattRanges = [];
    filterState.ips = [];
    filterState.badgeFilter = '';
    filterState.page = 1;
    if (els.searchInput) els.searchInput.value = '';
    if (els.clearSearchBtn) els.clearSearchBtn.hidden = true;
    syncSidebarInputs();
    renderAll();
  }

  function renderGrid(filtered) {
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (filterState.page > totalPages) filterState.page = totalPages;

    const start = (filterState.page - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    els.grid.classList.toggle('view-list', filterState.view === 'list');

    if (!pageItems.length) {
      els.grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1">
          <p style="margin:0;font-size:15px;font-weight:600">По выбранным фильтрам ничего не найдено</p>
          <p style="margin:0;color:var(--on-surface-variant)">Попробуйте ослабить фильтры по мощности или температуре света.</p>
          <button type="button" id="empty-reset-btn" class="btn btn-primary btn-sm">Сбросить фильтры</button>
        </div>
      `;
      document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
      els.pagination.innerHTML = '';
      return;
    }

    els.grid.innerHTML = pageItems.map((p) => {
      const badgeClass = p.badge === 'Хит'
        ? 'card-badge-hit'
        : (p.badge === 'Новинка' ? 'card-badge-new' : 'card-badge-sale');
      const stockClass = p.stock <= 0 ? 'stock-pill-out' : (p.stock <= 2 ? 'stock-pill-low' : 'stock-pill-ok');
      const stockLabel = p.stock <= 0
        ? 'Нет в наличии'
        : (p.stock <= 2 ? `Мало · ${p.stock} шт.` : `В наличии · ${p.stock} шт.`);
      const favActive = store.isFavorite(p.sku);

      return `
        <article class="product-card" data-sku="${store.escapeHtml(p.sku)}">
          <div class="card-media">
            ${p.badge ? `<span class="card-badge ${badgeClass}">${store.escapeHtml(p.badge)}</span>` : ''}
            <span class="stock-pill ${stockClass} tabular-nums">
              <span class="dot dot-sm"></span>
              <span>${stockLabel}</span>
            </span>
            <a href="product.html?id=${encodeURIComponent(p.sku)}">
              <img src="${store.escapeHtml(p.photo)}" alt="${store.escapeHtml(p.name)}" loading="lazy">
            </a>
            <button type="button" class="card-fav-btn ${favActive ? 'is-active' : ''}" data-fav-sku="${store.escapeHtml(p.sku)}" aria-label="Добавить в избранное">
              ${store.ICONS.heart}
            </button>
          </div>
          <div class="card-body">
            <div>
              <div class="card-sku">Арт. ${store.escapeHtml(p.sku)}</div>
              <h2 class="card-title"><a href="product.html?id=${encodeURIComponent(p.sku)}">${store.escapeHtml(p.name)}</a></h2>
              <p class="card-desc-list">${store.escapeHtml(p.description)}</p>
            </div>
            <div class="card-specs">
              ${p.wattage ? `<span class="spec-tag">${p.wattage} Вт</span>` : `<span class="spec-tag">${store.escapeHtml(p.voltage)}</span>`}
              <span class="spec-tag">${store.escapeHtml(p.kelvin)}</span>
              <span class="spec-tag">${store.escapeHtml(p.ip)}</span>
              <span class="card-swatch ${store.getSwatchClass(p.finish)}" title="${store.escapeHtml(p.finish)}"></span>
            </div>
            <footer class="card-footer">
              <span class="card-price tabular-nums">${store.formatRub(p.price)}</span>
              <button type="button" class="btn btn-primary btn-sm add-card-cart" data-cart-sku="${store.escapeHtml(p.sku)}">В корзину</button>
            </footer>
          </div>
        </article>
      `;
    }).join('');

    els.grid.querySelectorAll('.add-card-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.addToCart(btn.dataset.cartSku, 1);
        store.syncHeaderBadges();
        const prev = btn.textContent;
        btn.textContent = 'В корзине';
        store.showToast('Добавлено в корзину');
        setTimeout(() => { btn.textContent = prev; }, 1200);
      });
    });

    els.grid.querySelectorAll('.card-fav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = store.toggleFavorite(btn.dataset.favSku);
        btn.classList.toggle('is-active', res.active);
        store.syncHeaderBadges();
      });
    });

    renderPagination(filtered.length, start + 1, Math.min(start + PAGE_SIZE, filtered.length), totalPages);
  }

  function renderPagination(total, from, to, totalPages) {
    const pagesHtml = Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => `
      <button type="button" class="page-btn tabular-nums" data-page="${num}" ${num === filterState.page ? 'aria-current="page"' : ''}>${num}</button>
    `).join('');

    els.pagination.innerHTML = `
      <span class="pagination-summary tabular-nums">Показано ${from}-${to} из ${store.productWord(total)}</span>
      <div class="pagination-pages">
        ${pagesHtml}
        <button type="button" id="next-page-btn" class="page-btn" ${filterState.page >= totalPages ? 'disabled' : ''}>
          <span>Следующая</span>
          ${store.ICONS.chevronRight}
        </button>
      </div>
    `;

    els.pagination.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filterState.page = Number(btn.dataset.page);
        renderAll();
        window.scrollTo({ top: 140, behavior: 'smooth' });
      });
    });

    document.getElementById('next-page-btn')?.addEventListener('click', () => {
      if (filterState.page < totalPages) {
        filterState.page += 1;
        renderAll();
        window.scrollTo({ top: 140, behavior: 'smooth' });
      }
    });
  }

  function renderAll() {
    renderCategoryTabs();
    const filtered = getFilteredProducts();
    renderHeaderMeta(filtered.length);
    renderActiveChips();
    renderGrid(filtered);
  }

  // Event wiring
  els.inStockToggle?.addEventListener('click', () => {
    filterState.inStockOnly = !filterState.inStockOnly;
    filterState.page = 1;
    syncSidebarInputs();
    renderAll();
  });

  els.priceMinInput?.addEventListener('input', () => {
    filterState.minPrice = Math.max(0, Number(els.priceMinInput.value) || 0);
    filterState.page = 1;
    renderAll();
  });

  els.priceMaxInput?.addEventListener('input', () => {
    filterState.maxPrice = Math.max(0, Number(els.priceMaxInput.value) || 60000);
    if (els.priceMaxSlider) els.priceMaxSlider.value = String(Math.min(48000, filterState.maxPrice));
    filterState.page = 1;
    renderAll();
  });

  els.priceMaxSlider?.addEventListener('input', () => {
    filterState.maxPrice = Number(els.priceMaxSlider.value);
    if (els.priceMaxInput) els.priceMaxInput.value = String(filterState.maxPrice);
    filterState.page = 1;
    renderAll();
  });

  document.querySelectorAll('.kelvin-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.kelvin;
      if (filterState.kelvins.includes(k)) {
        filterState.kelvins = filterState.kelvins.filter((x) => x !== k);
      } else {
        filterState.kelvins.push(k);
      }
      filterState.page = 1;
      syncSidebarInputs();
      renderAll();
    });
  });

  document.querySelectorAll('.finish-check').forEach((chk) => {
    chk.addEventListener('change', () => {
      filterState.finishes = Array.from(document.querySelectorAll('.finish-check:checked')).map((c) => c.value);
      filterState.page = 1;
      renderAll();
    });
  });

  document.querySelectorAll('.watt-check').forEach((chk) => {
    chk.addEventListener('change', () => {
      filterState.wattRanges = Array.from(document.querySelectorAll('.watt-check:checked')).map((c) => c.value);
      filterState.page = 1;
      renderAll();
    });
  });

  document.querySelectorAll('.ip-check').forEach((chk) => {
    chk.addEventListener('change', () => {
      filterState.ips = Array.from(document.querySelectorAll('.ip-check:checked')).map((c) => c.value);
      filterState.page = 1;
      renderAll();
    });
  });

  els.sortSelect?.addEventListener('change', () => {
    filterState.sort = els.sortSelect.value;
    filterState.page = 1;
    renderAll();
  });

  els.viewGridBtn?.addEventListener('click', () => {
    filterState.view = 'grid';
    els.viewGridBtn.classList.add('is-active');
    els.viewListBtn.classList.remove('is-active');
    els.viewGridBtn.setAttribute('aria-pressed', 'true');
    els.viewListBtn.setAttribute('aria-pressed', 'false');
    renderGrid(getFilteredProducts());
  });

  els.viewListBtn?.addEventListener('click', () => {
    filterState.view = 'list';
    els.viewListBtn.classList.add('is-active');
    els.viewGridBtn.classList.remove('is-active');
    els.viewListBtn.setAttribute('aria-pressed', 'true');
    els.viewGridBtn.setAttribute('aria-pressed', 'false');
    renderGrid(getFilteredProducts());
  });

  els.mobileFilterBtn?.addEventListener('click', () => {
    els.filterSidebar?.classList.toggle('is-open');
  });

  els.sidebarApplyBtn?.addEventListener('click', () => {
    els.filterSidebar?.classList.remove('is-open');
    document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth' });
  });

  hydrateFiltersFromUrl();
  syncSidebarInputs();

  store.initSharedShell({
    onCategorySelect: (catId) => {
      filterState.category = catId;
      filterState.page = 1;
      renderAll();
    },
    onSearchLive: (q) => {
      filterState.query = q;
      filterState.page = 1;
      renderAll();
    },
    onSearchSubmit: (q) => {
      filterState.query = q;
      filterState.page = 1;
      renderAll();
    },
    onStateChange: renderAll
  });

  renderAll();
})();
