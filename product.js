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
    qtyMinus: document.getElementById('qty-minus'),
    qtyPlus: document.getElementById('qty-plus'),
    qtyValue: document.getElementById('qty-value'),
    addCartBtn: document.getElementById('add-pdp-to-cart'),
    quickTgBtn: document.getElementById('quick-tg-btn'),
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

    renderCompatible();
  }

  function getCompatibleProducts() {
    const skus = Array.isArray(product.compatibleSkus) ? product.compatibleSkus : [];
    const list = skus.map((s) => store.getProductBySku(s)).filter((p) => p && p.status !== 'Скрыт');
    if (list.length >= 4) return list.slice(0, 4);
    const extras = store.getVisibleProducts().filter((p) => p.sku !== product.sku && !list.some((l) => l.sku === p.sku));
    return list.concat(extras).slice(0, 4);
  }

  function renderCompatible() {
    const list = getCompatibleProducts();
    els.compatGrid.innerHTML = list.map((c) => `
      <article class="product-card">
        <div class="card-media">
          <span class="stock-pill ${c.stock <= 2 ? 'stock-pill-low' : 'stock-pill-ok'} tabular-nums">
            <span class="dot dot-sm"></span>
            <span>${c.stock} шт.</span>
          </span>
          <a href="product.html?id=${encodeURIComponent(c.sku)}">
            <img src="${store.escapeHtml(c.photo)}" alt="${store.escapeHtml(c.name)}">
          </a>
        </div>
        <div class="card-body">
          <div>
            <div class="card-sku">Арт. ${store.escapeHtml(c.sku)}</div>
            <h3 class="card-title"><a href="product.html?id=${encodeURIComponent(c.sku)}">${store.escapeHtml(c.name)}</a></h3>
          </div>
          <div class="card-specs">
            <span class="spec-tag">${store.escapeHtml(c.voltage)}</span>
            <span class="spec-tag">${store.escapeHtml(c.ip)}</span>
          </div>
          <footer class="card-footer">
            <span class="card-price tabular-nums">${store.formatRub(c.price)}</span>
            <button type="button" class="btn btn-primary btn-sm compat-add-btn" data-sku="${store.escapeHtml(c.sku)}">В корзину</button>
          </footer>
        </div>
      </article>
    `).join('');

    els.compatGrid.querySelectorAll('.compat-add-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.addToCart(btn.dataset.sku, 1);
        store.syncHeaderBadges();
        store.showToast('Комплектующее добавлено в корзину');
      });
    });
  }

  // Gallery thumbnail switch
  document.querySelectorAll('.pdp-thumb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.view;
      document.querySelectorAll('.pdp-thumb-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');

      if (mode === 'blueprint') {
        els.mainImg.hidden = true;
        els.blueprintWrap.hidden = false;
      } else {
        els.blueprintWrap.hidden = true;
        els.mainImg.hidden = false;
        els.mainImg.src = mode === 'beam' ? 'assets/prod-beam-interior.svg' : product.photo;
        els.mainImg.classList.toggle('is-cover', mode === 'beam');
      }
    });
  });

  // Variant selectors
  document.querySelectorAll('#kelvin-variants .var-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedKelvin = btn.dataset.kelvin;
      els.kelvinLabel.textContent = btn.dataset.label;
      document.querySelectorAll('#kelvin-variants .var-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  document.querySelectorAll('#finish-variants .var-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedFinish = btn.dataset.finish;
      els.finishLabel.textContent = selectedFinish;
      document.querySelectorAll('#finish-variants .var-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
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
    store.showToast(`${product.name} (${qty} шт.) добавлен в корзину`);
  });

  els.addBundleBtn?.addEventListener('click', () => {
    const list = getCompatibleProducts();
    list.forEach((c) => store.addToCart(c.sku, 1));
    store.syncHeaderBadges();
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

  store.initSharedShell({
    onStateChange: () => {
      renderCategoryStrip();
      renderProduct();
    }
  });

  renderCategoryStrip();
  renderProduct();
})();
