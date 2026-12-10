(() => {
  const cfg = window.FORMA_SVETA_CONFIG;
  const store = window.FormaSvetaStore;
  if (!cfg || !store) return;

  const params = new URLSearchParams(window.location.search);
  const requestedSku = params.get('id') || 'FS-TRK-014';

  let product = store.getProductBySku(requestedSku) || store.getVisibleProducts()[0] || store.getProducts()[0];
  let selectedKelvin = product.kelvin;
  let selectedFinish = product.finish;
  let qty = 1;

  const els = {
    catTabs: document.getElementById('pdp-category-tabs'),
    breadcrumbs: document.getElementById('pdp-breadcrumbs'),
    badge: document.getElementById('pdp-badge'),
    mainStage: document.getElementById('pdp-main-stage'),
    pdpFavBtn: document.getElementById('pdp-fav-btn'),
    mainImg: document.getElementById('pdp-main-img'),
    blueprintWrap: document.getElementById('pdp-blueprint-wrap'),
    thumbMainImg: document.getElementById('thumb-main-img'),
    thumbBlueprintMini: document.getElementById('thumb-blueprint-mini'),
    sku: document.getElementById('pdp-sku'),
    stockPill: document.getElementById('pdp-stock-pill'),
    title: document.getElementById('pdp-title'),
    desc: document.getElementById('pdp-desc'),
    kelvinLabel: document.getElementById('selected-kelvin-label'),
    finishLabel: document.getElementById('selected-finish-label'),
    price: document.getElementById('pdp-price'),
    oldPrice: document.getElementById('pdp-old-price'),
    qtyMinus: document.getElementById('qty-minus'),
    qtyPlus: document.getElementById('qty-plus'),
    qtyValue: document.getElementById('qty-value'),
    pdpActions: document.querySelector('.pdp-actions'),
    addCartBtn: document.getElementById('add-pdp-to-cart'),
    quickTgBtn: document.getElementById('quick-tg-btn'),
    stickyBar: document.getElementById('pdp-sticky-bar'),
    stickyPrice: document.getElementById('pdp-sticky-price'),
    stickyVariant: document.getElementById('pdp-sticky-variant'),
    stickyCartSlot: document.getElementById('pdp-sticky-cart-slot'),
    stickyTgBtn: document.getElementById('pdp-sticky-tg'),
    passport: document.getElementById('pdp-passport'),
    specsTable: document.getElementById('pdp-specs-table'),
    compatGrid: document.getElementById('compat-grid'),
    addBundleBtn: document.getElementById('add-bundle-btn'),
    quickModal: document.getElementById('quick-tg-modal'),
    closeQuickBtn: document.getElementById('close-quick-tg'),
    qtgName: document.getElementById('qtg-name'),
    qtgPhone: document.getElementById('qtg-phone'),
    qtgPreview: document.getElementById('qtg-preview'),
    qtgSubmitBtn: document.getElementById('qtg-submit-btn')
  };

  function renderCategoryStrip() {
    const visible = store.getVisibleProducts();
    const counts = {};
    visible.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });

    els.catTabs.innerHTML = cfg.categories.map((c) => {
      const cnt = c.id === 'all' ? visible.length : (counts[c.id] || 0);
      const isActive = c.id === product.category;
      return `
        <a href="index.html?cat=${encodeURIComponent(c.id)}" class="cat-tab ${isActive ? 'is-active' : ''}">
          <span>${store.escapeHtml(c.label)}</span>
          <span class="cat-tab-count tabular-nums">(${cnt})</span>
        </a>
      `;
    }).join('');
  }

  function renderProduct() {
    product = store.getProductBySku(product.sku) || product;
    document.title = `${product.name} - Форма света`;

    els.breadcrumbs.innerHTML = [
      '<a href="index.html">Главная</a>',
      '<span class="sep" aria-hidden="true">/</span>',
      '<a href="index.html">Каталог</a>',
      '<span class="sep" aria-hidden="true">/</span>',
      `<a href="index.html?cat=${encodeURIComponent(product.category)}">${store.escapeHtml(product.categoryName)}</a>`,
      '<span class="sep" aria-hidden="true">/</span>',
      `<span class="current">${store.escapeHtml(product.name)}</span>`
    ].join('');

    if (product.badge) {
      els.badge.hidden = false;
      els.badge.textContent = product.badge;
      els.badge.className = 'card-badge ' + (
        product.badge === 'Хит' ? 'card-badge-hit' : (product.badge === 'Новинка' ? 'card-badge-new' : 'card-badge-sale')
      );
    } else {
      els.badge.hidden = true;
    }

    els.mainImg.src = product.photo;
    els.mainImg.alt = product.name;
    els.thumbMainImg.src = product.photo;

    if (els.pdpFavBtn) {
      els.pdpFavBtn.classList.toggle('is-active', store.isFavorite(product.sku));
    }

    const blueprintMarkup = store.buildBlueprintSvg(product);
    els.blueprintWrap.innerHTML = blueprintMarkup;
    els.thumbBlueprintMini.innerHTML = blueprintMarkup;

    els.sku.textContent = `Арт. ${product.sku}`;
    els.stockPill.className = 'pdp-stock-pill tabular-nums ' + (
      product.stock <= 0 ? 'pdp-stock-out' : (product.stock <= 2 ? 'pdp-stock-low' : 'pdp-stock-ok')
    );
    els.stockPill.innerHTML = product.stock <= 0
      ? '<span class="dot dot-sm"></span><span>Под заказ (нет на складе)</span>'
      : `<span class="dot dot-sm"></span><span>В наличии на складе: ${product.stock} шт.</span>`;

    els.title.textContent = product.name;
    els.desc.textContent = product.description;
    els.price.textContent = store.formatRub(product.price);
    if (els.oldPrice) {
      const priceInfo = store.getOldPriceInfo(product);
      if (priceInfo.hasDiscount) {
        els.oldPrice.textContent = store.formatRub(priceInfo.oldPrice);
        els.oldPrice.hidden = false;
      } else {
        els.oldPrice.hidden = true;
      }
    }
    els.passport.textContent = `Паспорт изделия ${product.sku}`;

    document.querySelectorAll('#kelvin-variants .var-btn').forEach((btn) => {
      const match = btn.dataset.kelvin === selectedKelvin;
      btn.setAttribute('aria-pressed', String(match));
      if (match) els.kelvinLabel.textContent = btn.dataset.label;
    });
    if (!document.querySelector('#kelvin-variants .var-btn[aria-pressed="true"]')) {
      els.kelvinLabel.textContent = selectedKelvin;
    }

    document.querySelectorAll('#finish-variants .var-btn').forEach((btn) => {
      const match = btn.dataset.finish === selectedFinish;
      btn.setAttribute('aria-pressed', String(match));
      if (match) els.finishLabel.textContent = selectedFinish;
    });
    if (!document.querySelector('#finish-variants .var-btn[aria-pressed="true"]')) {
      els.finishLabel.textContent = selectedFinish;
    }

    const leftSpecs = [
      ['Мощность', product.wattage ? `${product.wattage} Вт` : 'Шинопровод / механика'],
      ['Световой поток', product.lumens],
      ['Индекс цветопередачи', product.cri],
      ['Угол рассеивания', product.beamAngle]
    ];
    const rightSpecs = [
      ['Напряжение', product.voltage],
      ['Степень защиты', product.ip],
      ['Габариты', product.dims],
      ['Гарантия', product.warranty]
    ];

    const renderCol = (rows) => `<div class="specs-col">${rows.map(([k, v]) => `
      <div class="spec-row"><span class="spec-name">${store.escapeHtml(k)}</span><span class="spec-val tabular-nums">${store.escapeHtml(v)}</span></div>
    `).join('')}</div>`;
    els.specsTable.innerHTML = renderCol(leftSpecs) + renderCol(rightSpecs);

    renderStickyBar();
    renderCompatible();
  }

  function renderStickyBar() {
    if (!els.stickyPrice || !els.stickyVariant || !els.stickyCartSlot) return;
    els.stickyPrice.textContent = store.formatRub(product.price);
    const shortFinish = String(selectedFinish || '').replace(' матовый', '');
    els.stickyVariant.textContent = `${selectedKelvin} · ${shortFinish}`;

    const variant = { kelvin: selectedKelvin, finish: selectedFinish };
    const inCartQty = store.getProductCartQty(product.sku, variant);
    if (inCartQty > 0) {
      els.stickyCartSlot.innerHTML = `
        <div class="card-cart-stepper pdp-sticky-stepper">
          <button type="button" class="card-step-btn" data-sticky-step="-1" aria-label="Уменьшить">${store.ICONS.minus}</button>
          <button type="button" class="card-step-label tabular-nums" data-sticky-open-cart="1">${inCartQty} в корзине</button>
          <button type="button" class="card-step-btn" data-sticky-step="1" aria-label="Увеличить">${store.ICONS.plus}</button>
        </div>
      `;
    } else {
      els.stickyCartSlot.innerHTML = `
        <button type="button" id="pdp-sticky-add" class="btn btn-primary btn-sm">
          ${store.ICONS.bagSm}
          <span>В корзину</span>
        </button>
      `;
    }

    document.getElementById('pdp-sticky-add')?.addEventListener('click', () => {
      store.addToCart(product.sku, qty, variant);
      store.syncHeaderBadges();
      renderStickyBar();
      store.showToast(`${product.name} (${qty} шт.) добавлен в корзину`);
    });

    els.stickyCartSlot.querySelectorAll('[data-sticky-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.stepProductCartQty(product.sku, Number(btn.dataset.stickyStep), variant);
        store.syncHeaderBadges();
        renderStickyBar();
      });
    });

    els.stickyCartSlot.querySelector('[data-sticky-open-cart]')?.addEventListener('click', () => {
      store.openCartDrawer();
    });
  }

  function getCompatibleProducts() {
    const skus = Array.isArray(product.compatibleSkus) ? product.compatibleSkus : [];
    const list = skus.map((s) => store.getProductBySku(s)).filter((p) => p && p.status !== 'Скрыт');
    if (list.length >= 4) return list.slice(0, 4);
    const extras = store.getVisibleProducts().filter((p) => p.sku !== product.sku && !list.some((l) => l.sku === p.sku));
    return list.concat(extras).slice(0, 4);
  }

  function bindCompatActions() {
    els.compatGrid.querySelectorAll('.add-card-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.stepProductCartQty(btn.dataset.cartSku, 1);
        store.syncHeaderBadges();
        const cardFooter = btn.closest('.card-footer');
        if (cardFooter) {
          cardFooter.innerHTML = store.renderCardCartControl(btn.dataset.cartSku);
          bindCompatActions();
        }
        store.showToast('Комплектующее добавлено в корзину');
      });
    });

    els.compatGrid.querySelectorAll('.card-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.dataset.sku;
        store.stepProductCartQty(sku, Number(btn.dataset.step));
        store.syncHeaderBadges();
        const cardFooter = btn.closest('.card-footer');
        if (cardFooter) {
          cardFooter.innerHTML = store.renderCardCartControl(sku);
          bindCompatActions();
        }
      });
    });

    els.compatGrid.querySelectorAll('[data-open-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.openCartDrawer();
      });
    });

    els.compatGrid.querySelectorAll('.card-fav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = store.toggleFavorite(btn.dataset.favSku);
        btn.classList.toggle('is-active', res.active);
        store.syncHeaderBadges();
      });
    });
  }

  function renderCompatible() {
    const list = getCompatibleProducts();
    els.compatGrid.innerHTML = list.map((c) => {
      const badgeClass = c.badge === 'Хит'
        ? 'card-badge-hit'
        : (c.badge === 'Новинка' ? 'card-badge-new' : 'card-badge-sale');
      const stockClass = c.stock <= 0 ? 'is-out' : (c.stock <= 2 ? 'is-low' : 'is-ok');
      const stockLabel = c.stock <= 0 ? 'Под заказ' : (c.stock <= 2 ? `Осталось ${c.stock} шт.` : `В наличии · ${c.stock} шт.`);
      const favActive = store.isFavorite(c.sku);
      const priceInfo = store.getOldPriceInfo(c);

      return `
        <article class="product-card" data-sku="${store.escapeHtml(c.sku)}">
          <div class="card-media">
            ${c.badge ? `<span class="card-badge ${badgeClass}">${store.escapeHtml(c.badge)}</span>` : ''}
            <a href="product.html?id=${encodeURIComponent(c.sku)}">
              <img src="${store.escapeHtml(c.photo)}" alt="${store.escapeHtml(c.name)}" loading="lazy">
            </a>
            <button type="button" class="card-fav-btn ${favActive ? 'is-active' : ''}" data-fav-sku="${store.escapeHtml(c.sku)}" aria-label="Добавить в избранное">
              ${store.ICONS.heart}
            </button>
          </div>
          <div class="card-body">
            <div class="card-price-block">
              <div class="card-price-line">
                <span class="card-price tabular-nums">${store.formatRub(c.price)}</span>
                ${priceInfo.hasDiscount ? `<span class="card-old-price tabular-nums">${store.formatRub(priceInfo.oldPrice)}</span>` : ''}
              </div>
              <div class="card-stock-line ${stockClass} tabular-nums">
                <span class="dot dot-sm"></span>
                <span>${stockLabel}</span>
              </div>
            </div>
            <div class="card-info-block">
              <div class="card-meta-row">
                <span class="card-series">${store.escapeHtml(c.series)}</span>
                <span class="card-sku">${store.escapeHtml(c.sku)}</span>
              </div>
              <h3 class="card-title"><a href="product.html?id=${encodeURIComponent(c.sku)}">${store.escapeHtml(c.name)}</a></h3>
            </div>
            <div class="card-specs">
              <span class="card-swatch ${store.getSwatchClass(c.finish)}" title="${store.escapeHtml(c.finish)}"></span>
              <span class="spec-tag">${store.escapeHtml(c.voltage)}</span>
              <span class="spec-tag">${store.escapeHtml(c.ip)}</span>
            </div>
            <footer class="card-footer">
              ${store.renderCardCartControl(c.sku)}
            </footer>
          </div>
        </article>
      `;
    }).join('');

    bindCompatActions();
  }

  // Gallery thumbnail switch & touch swipe
  const thumbBtns = Array.from(document.querySelectorAll('.pdp-thumb-btn'));
  function activateGalleryView(mode) {
    thumbBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === mode)));
    if (mode === 'blueprint') {
      els.mainImg.hidden = true;
      els.blueprintWrap.hidden = false;
    } else {
      els.blueprintWrap.hidden = true;
      els.mainImg.hidden = false;
      els.mainImg.src = mode === 'beam' ? 'assets/prod-beam-interior.svg' : product.photo;
      els.mainImg.classList.toggle('is-cover', mode === 'beam');
    }
  }

  thumbBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateGalleryView(btn.dataset.view);
    });
  });

  if (els.mainStage) {
    let touchStartX = 0;
    let touchStartY = 0;
    els.mainStage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    els.mainStage.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      const views = ['main', 'beam', 'blueprint'];
      const currentIdx = Math.max(0, views.findIndex((v) => {
        const b = thumbBtns.find((btn) => btn.dataset.view === v);
        return b && b.getAttribute('aria-pressed') === 'true';
      }));
      const nextIdx = dx < 0 ? (currentIdx + 1) % views.length : (currentIdx - 1 + views.length) % views.length;
      activateGalleryView(views[nextIdx]);
    }, { passive: true });
  }

  els.pdpFavBtn?.addEventListener('click', () => {
    const res = store.toggleFavorite(product.sku);
    els.pdpFavBtn.classList.toggle('is-active', res.active);
    store.syncHeaderBadges();
    store.showToast(res.active ? 'Добавлено в избранное' : 'Удалено из избранного');
  });

  // Variant selectors
  document.querySelectorAll('#kelvin-variants .var-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedKelvin = btn.dataset.kelvin;
      els.kelvinLabel.textContent = btn.dataset.label;
      document.querySelectorAll('#kelvin-variants .var-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderStickyBar();
    });
  });

  document.querySelectorAll('#finish-variants .var-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedFinish = btn.dataset.finish;
      els.finishLabel.textContent = selectedFinish;
      document.querySelectorAll('#finish-variants .var-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderStickyBar();
    });
  });

  els.qtyMinus?.addEventListener('click', () => {
    if (qty > 1) {
      qty -= 1;
      els.qtyValue.textContent = String(qty);
    }
  });

  els.qtyPlus?.addEventListener('click', () => {
    const cap = Math.max(1, product.stock || 20);
    if (qty < cap) {
      qty += 1;
      els.qtyValue.textContent = String(qty);
    }
  });

  els.addCartBtn?.addEventListener('click', () => {
    store.addToCart(product.sku, qty, { kelvin: selectedKelvin, finish: selectedFinish });
    store.syncHeaderBadges();
    renderStickyBar();
    store.showToast(`${product.name} (${qty} шт.) добавлен в корзину`);
  });

  els.addBundleBtn?.addEventListener('click', () => {
    const list = getCompatibleProducts();
    list.forEach((c) => store.addToCart(c.sku, 1));
    store.syncHeaderBadges();
    renderCompatible();
    store.showToast(`Добавлен комплект из ${list.length} позиций`);
  });

  function updateQuickTgPreview() {
    const name = (els.qtgName.value || '').trim() || 'Дмитрий';
    const phone = (els.qtgPhone.value || '').trim() || '+7 (926) 440-12-88';
    const total = product.price * qty;
    els.qtgPreview.textContent = [
      `Быстрый заказ с сайта «${cfg.brand.name}»`,
      '',
      `Покупатель: ${name}`,
      `Телефон: ${phone}`,
      `Товар: ${product.sku} ${product.name}`,
      `Вариант: ${selectedKelvin}, ${selectedFinish}`,
      `Количество: ${qty} шт.`,
      `Сумма: ${store.formatRub(total)}`
    ].join('\n');
  }

  els.quickTgBtn?.addEventListener('click', () => {
    updateQuickTgPreview();
    els.quickModal.hidden = false;
  });
  els.stickyTgBtn?.addEventListener('click', () => {
    updateQuickTgPreview();
    els.quickModal.hidden = false;
  });
  els.closeQuickBtn?.addEventListener('click', () => { els.quickModal.hidden = true; });
  els.quickModal?.addEventListener('click', (e) => {
    if (e.target === els.quickModal) els.quickModal.hidden = true;
  });
  els.qtgName?.addEventListener('input', updateQuickTgPreview);
  els.qtgPhone?.addEventListener('input', updateQuickTgPreview);

  els.qtgSubmitBtn?.addEventListener('click', async () => {
    const text = els.qtgPreview.textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    const order = store.createOrder({
      customerName: els.qtgName.value,
      customerPhone: els.qtgPhone.value,
      comment: 'Быстрый заказ со страницы товара',
      items: [{ sku: product.sku, name: product.name, qty, price: product.price, kelvin: selectedKelvin, finish: selectedFinish }],
      clearCartAfter: false
    });
    els.quickModal.hidden = true;
    renderProduct();
    store.showToast(`Заказ #${order.id} сохранен в админке`, 'Открыть админку', () => {
      window.location.href = 'admin.html?tab=orders';
    });
  });

  if (els.pdpActions && els.stickyBar && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const shouldShow = !entry.isIntersecting;
        els.stickyBar.hidden = !shouldShow;
        document.body.classList.toggle('has-pdp-sticky', shouldShow);
      });
    }, { threshold: 0.05 });
    observer.observe(els.pdpActions);
  }

  store.initSharedShell({
    page: 'product',
    onStateChange: () => {
      renderCategoryStrip();
      renderProduct();
    }
  });

  renderCategoryStrip();
  renderProduct();
})();
