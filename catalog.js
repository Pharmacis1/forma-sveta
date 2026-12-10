(() => {
  const cfg = window.FORMA_SVETA_CONFIG;
  const store = window.FormaSvetaStore;
  if (!cfg || !store) return;

  const PAGE_SIZE = 12;

  const SORT_LABELS = {
    popular: 'Популярные',
    'price-asc': 'Сначала дешевле',
    'price-desc': 'Сначала дороже',
    stock: 'По остатку'
  };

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
    page: 1,
    loadedPages: 1
  };

  const els = {
    categoryTabs: document.getElementById('category-tabs'),
    breadcrumbs: document.getElementById('catalog-breadcrumbs'),
    h1: document.getElementById('catalog-h1'),
    foundCounter: document.getElementById('found-counter'),
    toolbarRow: document.querySelector('.toolbar-row'),
    activeChips: document.getElementById('active-filters-list'),
    sortSelect: document.getElementById('sort-select'),
    viewGridBtn: document.getElementById('view-grid-btn'),
    viewListBtn: document.getElementById('view-list-btn'),
    filterSidebar: document.getElementById('filter-sidebar'),
    filterBackdrop: document.getElementById('filter-backdrop'),
    filterSheetClose: document.getElementById('filter-sheet-close'),
    filterSheetReset: document.getElementById('filter-sheet-reset'),
    mobileFilterBtn: document.getElementById('mobile-filter-toggle'),
    mobileFilterPill: document.getElementById('mobile-filter-pill'),
    mobileFilterBadge: document.getElementById('mobile-filter-badge'),
    mobileSortBtn: document.getElementById('mobile-sort-btn'),
    mobileSortLabel: document.getElementById('mobile-sort-label'),
    mobileSortSheet: document.getElementById('mobile-sort-sheet'),
    closeSortSheet: document.getElementById('close-sort-sheet'),
    mobileViewToggle: document.getElementById('mobile-view-toggle'),
    mobileFeedTitle: document.getElementById('mobile-feed-title'),
    mobileFeedCount: document.getElementById('mobile-feed-count'),
    mobileResetBtn: document.getElementById('mobile-reset-btn'),
    inStockToggle: document.getElementById('in-stock-toggle'),
    priceMinInput: document.getElementById('price-min-input'),
    priceMaxInput: document.getElementById('price-max-input'),
    priceMaxSlider: document.getElementById('price-max-slider'),
    sidebarApplyBtn: document.getElementById('sidebar-apply-btn'),
    grid: document.getElementById('product-grid'),
    loadMoreWrap: document.getElementById('load-more-wrap'),
    loadMoreBtn: document.getElementById('load-more-btn'),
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
        filterState.loadedPages = 1;
        renderAll();
      });
    });
  }

  function countActiveFilters() {
    let n = 0;
    if (filterState.query) n += 1;
    if (filterState.inStockOnly) n += 1;
    if (filterState.minPrice > 2400 || filterState.maxPrice < 48000) n += 1;
    n += filterState.kelvins.length;
    n += filterState.finishes.length;
    n += filterState.wattRanges.length;
    n += filterState.ips.length;
    if (filterState.badgeFilter) n += 1;
    return n;
  }

  function syncMobileControls(totalCount) {
    const catObj = cfg.categories.find((c) => c.id === filterState.category) || cfg.categories[0];
    if (els.mobileFeedTitle) els.mobileFeedTitle.textContent = catObj.label;
    if (els.mobileFeedCount) els.mobileFeedCount.textContent = store.productWord(totalCount);

    const activeCnt = countActiveFilters();
    if (els.mobileFilterBadge) {
      els.mobileFilterBadge.textContent = String(activeCnt);
      els.mobileFilterBadge.hidden = activeCnt === 0;
    }
    if (els.mobileResetBtn) {
      els.mobileResetBtn.hidden = activeCnt === 0 && filterState.category === 'all';
    }
    if (els.mobileSortLabel) {
      els.mobileSortLabel.textContent = SORT_LABELS[filterState.sort] || 'Популярные';
    }
    document.querySelectorAll('.sort-sheet-opt').forEach((opt) => {
      opt.classList.toggle('is-active', opt.dataset.sort === filterState.sort);
    });

    document.querySelectorAll('[data-quick]').forEach((btn) => {
      const q = btn.dataset.quick;
      let pressed = false;
      if (q === 'instock') pressed = filterState.inStockOnly;
      else if (q === 'hit') pressed = filterState.badgeFilter === 'hit';
      else if (q === 'sale') pressed = filterState.badgeFilter === 'sale';
      else if (q === '2700K' || q === '3000K') pressed = filterState.kelvins.includes(q);
      else if (q === 'ip44') pressed = filterState.ips.includes('IP44') && filterState.ips.includes('IP65');
      btn.setAttribute('aria-pressed', String(pressed));
    });

    if (els.mobileViewToggle) {
      const isList = filterState.view === 'list';
      els.mobileViewToggle.setAttribute('aria-pressed', String(isList));
      els.mobileViewToggle.innerHTML = isList ? store.ICONS.grid : store.ICONS.list;
    }
  }

  function renderHeaderMeta(totalCount) {
    const catObj = cfg.categories.find((c) => c.id === filterState.category) || cfg.categories[0];
    const title = filterState.category === 'all' ? 'Каталог освещения' : catObj.label;

    if (els.h1) els.h1.textContent = title;
    if (els.foundCounter) els.foundCounter.textContent = `Найдено ${store.productWord(totalCount)}`;
    if (els.sidebarApplyBtn) els.sidebarApplyBtn.textContent = `Показать ${store.productWord(totalCount)}`;

    syncMobileControls(totalCount);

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
      els.toolbarRow?.classList.add('is-empty');
      els.activeChips.innerHTML = '<span class="empty-filters-note" style="font-size:13px;color:var(--on-surface-variant)">Фильтры не выбраны: показаны актуальные позиции каталога</span>';
      return;
    }
    els.toolbarRow?.classList.remove('is-empty');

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
        filterState.loadedPages = 1;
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
    filterState.loadedPages = 1;
    if (els.searchInput) els.searchInput.value = '';
    if (els.clearSearchBtn) els.clearSearchBtn.hidden = true;
    syncSidebarInputs();
    renderAll();
  }

  function bindCardActions() {
    els.grid.querySelectorAll('.add-card-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.stepProductCartQty(btn.dataset.cartSku, 1);
        store.syncHeaderBadges();
        const cardFooter = btn.closest('.card-footer');
        if (cardFooter) {
          cardFooter.innerHTML = store.renderCardCartControl(btn.dataset.cartSku);
          bindCardActions();
        }
        store.showToast('Добавлено в корзину');
      });
    });

    els.grid.querySelectorAll('.card-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.dataset.sku;
        const delta = Number(btn.dataset.step);
        store.stepProductCartQty(sku, delta);
        store.syncHeaderBadges();
        const cardFooter = btn.closest('.card-footer');
        if (cardFooter) {
          cardFooter.innerHTML = store.renderCardCartControl(sku);
          bindCardActions();
        }
      });
    });

    els.grid.querySelectorAll('[data-open-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.openCartDrawer();
      });
    });

    els.grid.querySelectorAll('.card-fav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = store.toggleFavorite(btn.dataset.favSku);
        btn.classList.toggle('is-active', res.active);
        store.syncHeaderBadges();
      });
    });
  }

  function renderGrid(filtered) {
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (filterState.page > totalPages) filterState.page = totalPages;

    const start = filterState.page === 1 ? 0 : (filterState.page - 1) * PAGE_SIZE;
    const end = filterState.page === 1
      ? Math.min(filtered.length, PAGE_SIZE * filterState.loadedPages)
      : Math.min(filtered.length, start + PAGE_SIZE);
    const pageItems = filtered.slice(start, end);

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
      if (els.loadMoreWrap) els.loadMoreWrap.hidden = true;
      els.pagination.innerHTML = '';
      return;
    }

    els.grid.innerHTML = pageItems.map((p) => {
      const badgeClass = p.badge === 'Хит'
        ? 'card-badge-hit'
        : (p.badge === 'Новинка' ? 'card-badge-new' : 'card-badge-sale');
      const stockClass = p.stock <= 0 ? 'is-out' : (p.stock <= 2 ? 'is-low' : 'is-ok');
      const stockLabel = p.stock <= 0
        ? 'Под заказ'
        : (p.stock <= 2 ? `Осталось ${p.stock} шт.` : `В наличии · ${p.stock} шт.`);
      const favActive = store.isFavorite(p.sku);
      const priceInfo = store.getOldPriceInfo(p);
      const urgencyPct = p.stock > 0 && p.stock <= 3 ? Math.max(16, Math.round((p.stock / 5) * 100)) : 0;

      return `
        <article class="product-card" data-sku="${store.escapeHtml(p.sku)}">
          <div class="card-media">
            ${p.badge ? `<span class="card-badge ${badgeClass}">${store.escapeHtml(p.badge)}</span>` : ''}
            <a href="product.html?id=${encodeURIComponent(p.sku)}">
              <img src="${store.escapeHtml(p.photo)}" alt="${store.escapeHtml(p.name)}" loading="lazy">
            </a>
            <button type="button" class="card-fav-btn ${favActive ? 'is-active' : ''}" data-fav-sku="${store.escapeHtml(p.sku)}" aria-label="Добавить в избранное">
              ${store.ICONS.heart}
            </button>
          </div>
          <div class="card-body">
            <div class="card-price-block">
              <div class="card-price-line">
                <span class="card-price tabular-nums">${store.formatRub(p.price)}</span>
                ${priceInfo.hasDiscount ? `<span class="card-old-price tabular-nums">${store.formatRub(priceInfo.oldPrice)}</span>` : ''}
              </div>
              <div class="card-stock-line ${stockClass} tabular-nums">
                <span class="dot dot-sm"></span>
                <span>${stockLabel}</span>
              </div>
              ${urgencyPct ? `<div class="card-urgency-bar" aria-hidden="true"><span style="width:${urgencyPct}%"></span></div>` : ''}
            </div>
            <div class="card-info-block">
              <div class="card-meta-row">
                <span class="card-series">${store.escapeHtml(p.series)}</span>
                <span class="card-sku">${store.escapeHtml(p.sku)}</span>
              </div>
              <h2 class="card-title"><a href="product.html?id=${encodeURIComponent(p.sku)}">${store.escapeHtml(p.name)}</a></h2>
              <p class="card-desc-list">${store.escapeHtml(p.description)}</p>
            </div>
            <div class="card-specs">
              <span class="card-swatch ${store.getSwatchClass(p.finish)}" title="${store.escapeHtml(p.finish)}"></span>
              ${p.wattage ? `<span class="spec-tag">${p.wattage} Вт</span>` : `<span class="spec-tag">${store.escapeHtml(p.voltage)}</span>`}
              <span class="spec-tag">${store.escapeHtml(p.kelvin)}</span>
              <span class="spec-tag">${store.escapeHtml(p.ip)}</span>
            </div>
            <footer class="card-footer">
              ${store.renderCardCartControl(p.sku)}
            </footer>
          </div>
        </article>
      `;
    }).join('');

    bindCardActions();

    if (els.loadMoreWrap && els.loadMoreBtn) {
      const remaining = filtered.length - end;
      if (filterState.page === 1 && remaining > 0) {
        els.loadMoreWrap.hidden = false;
        const nextChunk = Math.min(PAGE_SIZE, remaining);
        els.loadMoreBtn.textContent = `Показать ещё ${store.productWord(nextChunk)} (осталось ${remaining})`;
      } else {
        els.loadMoreWrap.hidden = true;
      }
    }

    renderPagination(filtered.length, start + 1, end, totalPages);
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
        filterState.loadedPages = 1;
        renderAll();
        window.scrollTo({ top: 100, behavior: 'smooth' });
      });
    });

    document.getElementById('next-page-btn')?.addEventListener('click', () => {
      if (filterState.page < totalPages) {
        filterState.page += 1;
        filterState.loadedPages = 1;
        renderAll();
        window.scrollTo({ top: 100, behavior: 'smooth' });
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

  function openFilterSheet() {
    els.filterSidebar?.classList.add('is-open');
    if (els.filterBackdrop) els.filterBackdrop.hidden = false;
  }

  function closeFilterSheet() {
    els.filterSidebar?.classList.remove('is-open');
    if (els.filterBackdrop) els.filterBackdrop.hidden = true;
  }

  function openSortSheet() {
    if (els.mobileSortSheet) els.mobileSortSheet.hidden = false;
  }

  function closeSortSheet() {
    if (els.mobileSortSheet) els.mobileSortSheet.hidden = true;
  }

  // Event wiring
  els.inStockToggle?.addEventListener('click', () => {
    filterState.inStockOnly = !filterState.inStockOnly;
    filterState.page = 1;
    filterState.loadedPages = 1;
    syncSidebarInputs();
    renderAll();
  });

  els.priceMinInput?.addEventListener('input', () => {
    filterState.minPrice = Math.max(0, Number(els.priceMinInput.value) || 0);
    filterState.page = 1;
    filterState.loadedPages = 1;
    renderAll();
  });

  els.priceMaxInput?.addEventListener('input', () => {
    filterState.maxPrice = Math.max(0, Number(els.priceMaxInput.value) || 60000);
    if (els.priceMaxSlider) els.priceMaxSlider.value = String(Math.min(48000, filterState.maxPrice));
    filterState.page = 1;
    filterState.loadedPages = 1;
    renderAll();
  });

  els.priceMaxSlider?.addEventListener('input', () => {
    filterState.maxPrice = Number(els.priceMaxSlider.value);
    if (els.priceMaxInput) els.priceMaxInput.value = String(filterState.maxPrice);
    filterState.page = 1;
    filterState.loadedPages = 1;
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
      filterState.loadedPages = 1;
      syncSidebarInputs();
      renderAll();
    });
  });

  document.querySelectorAll('.finish-check').forEach((chk) => {
    chk.addEventListener('change', () => {
      filterState.finishes = Array.from(document.querySelectorAll('.finish-check:checked')).map((c) => c.value);
      filterState.page = 1;
      filterState.loadedPages = 1;
      renderAll();
    });
  });

  document.querySelectorAll('.watt-check').forEach((chk) => {
    chk.addEventListener('change', () => {
      filterState.wattRanges = Array.from(document.querySelectorAll('.watt-check:checked')).map((c) => c.value);
      filterState.page = 1;
      filterState.loadedPages = 1;
      renderAll();
    });
  });

  document.querySelectorAll('.ip-check').forEach((chk) => {
    chk.addEventListener('change', () => {
      filterState.ips = Array.from(document.querySelectorAll('.ip-check:checked')).map((c) => c.value);
      filterState.page = 1;
      filterState.loadedPages = 1;
      renderAll();
    });
  });

  els.sortSelect?.addEventListener('change', () => {
    filterState.sort = els.sortSelect.value;
    filterState.page = 1;
    filterState.loadedPages = 1;
    renderAll();
  });

  function setViewMode(mode) {
    filterState.view = mode;
    els.viewGridBtn?.classList.toggle('is-active', mode === 'grid');
    els.viewListBtn?.classList.toggle('is-active', mode === 'list');
    els.viewGridBtn?.setAttribute('aria-pressed', String(mode === 'grid'));
    els.viewListBtn?.setAttribute('aria-pressed', String(mode === 'list'));
    const filtered = getFilteredProducts();
    syncMobileControls(filtered.length);
    renderGrid(filtered);
  }

  els.viewGridBtn?.addEventListener('click', () => setViewMode('grid'));
  els.viewListBtn?.addEventListener('click', () => setViewMode('list'));
  els.mobileViewToggle?.addEventListener('click', () => {
    setViewMode(filterState.view === 'grid' ? 'list' : 'grid');
  });

  els.mobileFilterBtn?.addEventListener('click', openFilterSheet);
  els.mobileFilterPill?.addEventListener('click', openFilterSheet);
  els.filterBackdrop?.addEventListener('click', closeFilterSheet);
  els.filterSheetClose?.addEventListener('click', closeFilterSheet);
  els.filterSheetReset?.addEventListener('click', resetFilters);
  els.mobileResetBtn?.addEventListener('click', resetFilters);

  els.sidebarApplyBtn?.addEventListener('click', () => {
    closeFilterSheet();
    document.getElementById('product-grid')?.scrollIntoView({ behavior: 'smooth' });
  });

  els.mobileSortBtn?.addEventListener('click', openSortSheet);
  els.closeSortSheet?.addEventListener('click', closeSortSheet);
  els.mobileSortSheet?.addEventListener('click', (e) => {
    if (e.target === els.mobileSortSheet) closeSortSheet();
  });
  document.querySelectorAll('.sort-sheet-opt').forEach((opt) => {
    opt.addEventListener('click', () => {
      filterState.sort = opt.dataset.sort;
      if (els.sortSelect) els.sortSelect.value = filterState.sort;
      filterState.page = 1;
      filterState.loadedPages = 1;
      closeSortSheet();
      renderAll();
    });
  });

  document.querySelectorAll('[data-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.quick;
      if (q === 'instock') {
        filterState.inStockOnly = !filterState.inStockOnly;
      } else if (q === 'hit') {
        filterState.badgeFilter = filterState.badgeFilter === 'hit' ? '' : 'hit';
      } else if (q === 'sale') {
        filterState.badgeFilter = filterState.badgeFilter === 'sale' ? '' : 'sale';
      } else if (q === '2700K' || q === '3000K') {
        if (filterState.kelvins.includes(q)) {
          filterState.kelvins = filterState.kelvins.filter((x) => x !== q);
        } else {
          filterState.kelvins.push(q);
        }
      } else if (q === 'ip44') {
        const both = filterState.ips.includes('IP44') && filterState.ips.includes('IP65');
        if (both) {
          filterState.ips = filterState.ips.filter((x) => x !== 'IP44' && x !== 'IP65');
        } else {
          if (!filterState.ips.includes('IP44')) filterState.ips.push('IP44');
          if (!filterState.ips.includes('IP65')) filterState.ips.push('IP65');
        }
      }
      filterState.page = 1;
      filterState.loadedPages = 1;
      syncSidebarInputs();
      renderAll();
    });
  });

  els.loadMoreBtn?.addEventListener('click', () => {
    filterState.loadedPages += 1;
    renderGrid(getFilteredProducts());
  });

  hydrateFiltersFromUrl();
  syncSidebarInputs();

  store.initSharedShell({
    page: 'catalog',
    onCategorySelect: (catId) => {
      filterState.category = catId;
      filterState.page = 1;
      filterState.loadedPages = 1;
      renderAll();
    },
    onSearchLive: (q) => {
      filterState.query = q;
      filterState.page = 1;
      filterState.loadedPages = 1;
      renderAll();
    },
    onSearchSubmit: (q) => {
      filterState.query = q;
      filterState.page = 1;
      filterState.loadedPages = 1;
      renderAll();
    },
    onStateChange: renderAll
  });

  renderAll();
})();
