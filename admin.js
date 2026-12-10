(() => {
  const cfg = window.FORMA_SVETA_CONFIG;
  const store = window.FormaSvetaStore;
  if (!cfg || !store) return;

  const tabParam = new URLSearchParams(window.location.search).get('tab');
  let activeTab = tabParam === 'orders' || tabParam === 'integrations' ? tabParam : 'products';
  let editingSku = null;

  const els = {
    tabProductsBtn: document.getElementById('tab-products'),
    tabOrdersBtn: document.getElementById('tab-orders'),
    tabIntegrationsBtn: document.getElementById('tab-integrations'),
    tabProductsCount: document.getElementById('tab-products-count'),
    tabOrdersCount: document.getElementById('tab-orders-count'),
    sectionProducts: document.getElementById('section-products'),
    sectionOrders: document.getElementById('section-orders'),
    sectionIntegrations: document.getElementById('section-integrations'),
    openIntegrationsBtn: document.getElementById('open-integrations-btn'),
    crmWebhookPreview: document.getElementById('crm-webhook-preview'),
    copyWebhookBtn: document.getElementById('copy-webhook-json-btn'),
    testWebhookBtn: document.getElementById('test-webhook-btn'),
    kpiTotal: document.getElementById('kpi-total'),
    kpiInstock: document.getElementById('kpi-instock'),
    kpiLow: document.getElementById('kpi-low'),
    kpiNewOrders: document.getElementById('kpi-new-orders'),
    searchInput: document.getElementById('admin-search-input'),
    catFilter: document.getElementById('admin-cat-filter'),
    statusFilter: document.getElementById('admin-status-filter'),
    productsTbody: document.getElementById('admin-products-tbody'),
    latestOrderBanner: document.getElementById('latest-order-banner'),
    ordersStatusFilter: document.getElementById('orders-status-filter'),
    ordersTbody: document.getElementById('admin-orders-tbody'),
    resetDemoBtn: document.getElementById('reset-demo-btn'),
    bulkBtn: document.getElementById('bulk-price-btn'),
    bulkModal: document.getElementById('bulk-modal'),
    closeBulkBtn: document.getElementById('close-bulk-modal'),
    bulkForm: document.getElementById('bulk-price-form'),
    bulkCat: document.getElementById('bulk-cat'),
    bulkPercent: document.getElementById('bulk-percent'),
    bulkImpactNote: document.getElementById('bulk-impact-note'),
    addProductBtn: document.getElementById('add-product-btn'),
    productModal: document.getElementById('product-modal'),
    productModalTitle: document.getElementById('product-modal-title'),
    closeProductModal: document.getElementById('close-product-modal'),
    productForm: document.getElementById('product-modal-form'),
    pmSku: document.getElementById('pm-sku'),
    pmCat: document.getElementById('pm-cat'),
    pmName: document.getElementById('pm-name'),
    pmSeries: document.getElementById('pm-series'),
    pmKelvin: document.getElementById('pm-kelvin'),
    pmFinish: document.getElementById('pm-finish'),
    pmIp: document.getElementById('pm-ip'),
    pmWatt: document.getElementById('pm-watt'),
    pmPrice: document.getElementById('pm-price'),
    pmStock: document.getElementById('pm-stock'),
    pmPhoto: document.getElementById('pm-photo')
  };

  function statusClass(status) {
    if (status === 'В наличии') return 'status-pill-ok';
    if (status === 'Мало') return 'status-pill-low';
    if (status === 'Новый') return 'status-pill-new';
    return 'status-pill-hidden';
  }

  function orderStatusClass(status) {
    if (status === 'Новый') return 'status-pill-new';
    if (status === 'В работе') return 'status-pill-low';
    return 'status-pill-ok';
  }

  function renderKpis() {
    const products = store.getProducts();
    const orders = store.getOrders();
    const instockCount = products.filter((p) => p.status === 'В наличии').length;
    const lowCount = products.filter((p) => p.status === 'Мало' || (p.status !== 'Скрыт' && p.stock > 0 && p.stock < 3)).length;
    const newOrdersCount = orders.filter((o) => o.status === 'Новый').length;

    els.kpiTotal.textContent = String(products.length);
    els.kpiInstock.textContent = String(instockCount);
    els.kpiLow.textContent = String(lowCount);
    els.kpiNewOrders.textContent = String(newOrdersCount);
    els.tabProductsCount.textContent = `(${products.length})`;
    els.tabOrdersCount.textContent = `(${orders.length})`;
    store.syncHeaderBadges();
  }

  function renderProductsTable() {
    const q = (els.searchInput.value || '').trim().toLowerCase();
    const cat = els.catFilter.value;
    const stFilter = els.statusFilter.value;

    const list = store.getProducts().filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (stFilter !== 'all' && p.status !== stFilter) return false;
      if (q) {
        const hay = `${p.sku} ${p.name} ${p.series} ${p.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!list.length) {
      els.productsTbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--on-surface-variant)">По заданным фильтрам товары не найдены</td></tr>';
      return;
    }

    els.productsTbody.innerHTML = list.map((p) => `
      <tr data-sku="${store.escapeHtml(p.sku)}">
        <td>
          <div class="admin-sku-cell">
            <img src="${store.escapeHtml(p.photo)}" alt="${store.escapeHtml(p.name)}" class="admin-thumb">
            <span class="mono" style="font-size:13px">${store.escapeHtml(p.sku)}</span>
          </div>
        </td>
        <td>
          <span class="admin-prod-title">${store.escapeHtml(p.name)}</span>
          <span class="admin-prod-sub">${store.escapeHtml(p.series)} · ${store.escapeHtml(p.kelvin)}</span>
        </td>
        <td style="font-size:13px">${store.escapeHtml(p.categoryName)}</td>
        <td>
          <input type="number" min="100" step="100" value="${p.price}" aria-label="Цена ${store.escapeHtml(p.name)}" class="inline-price-input tabular-nums row-price">
        </td>
        <td>
          <div class="table-stock-stepper">
            <button type="button" class="table-step-btn row-minus" aria-label="Уменьшить остаток">${store.ICONS.minus}</button>
            <input type="number" min="0" value="${p.stock}" aria-label="Остаток ${store.escapeHtml(p.name)}" class="inline-stock-input tabular-nums row-stock">
            <button type="button" class="table-step-btn row-plus" aria-label="Увеличить остаток">${store.ICONS.plus}</button>
          </div>
        </td>
        <td>
          <select aria-label="Статус ${store.escapeHtml(p.name)}" class="status-pill-select ${statusClass(p.status)} row-status">
            <option value="В наличии" ${p.status === 'В наличии' ? 'selected' : ''}>В наличии</option>
            <option value="Мало" ${p.status === 'Мало' ? 'selected' : ''}>Мало</option>
            <option value="Скрыт" ${p.status === 'Скрыт' ? 'selected' : ''}>Скрыт</option>
          </select>
        </td>
        <td style="text-align:right">
          <div style="display:inline-flex;gap:6px">
            <a href="product.html?id=${encodeURIComponent(p.sku)}" class="icon-square-btn" title="Открыть на сайте" aria-label="Открыть на сайте">${store.ICONS.external}</a>
            <button type="button" class="icon-square-btn row-edit" title="Редактировать" aria-label="Редактировать">${store.ICONS.edit}</button>
            <button type="button" class="icon-square-btn is-danger row-delete" title="Удалить" aria-label="Удалить">${store.ICONS.trash}</button>
          </div>
        </td>
      </tr>
    `).join('');

    els.productsTbody.querySelectorAll('tr').forEach((tr) => {
      const sku = tr.dataset.sku;
      const priceInp = tr.querySelector('.row-price');
      const stockInp = tr.querySelector('.row-stock');
      const minusBtn = tr.querySelector('.row-minus');
      const plusBtn = tr.querySelector('.row-plus');
      const statusSel = tr.querySelector('.row-status');
      const editBtn = tr.querySelector('.row-edit');
      const delBtn = tr.querySelector('.row-delete');

      priceInp?.addEventListener('change', () => {
        const val = Math.max(100, Number(priceInp.value) || 100);
        priceInp.value = String(val);
        store.updateProduct(sku, { price: val });
        store.showToast(`Цена ${sku} обновлена: ${store.formatRub(val)}`);
      });

      const applyStock = (nextStock) => {
        const clean = Math.max(0, Number(nextStock) || 0);
        const updated = store.updateProduct(sku, { stock: clean });
        if (updated) {
          stockInp.value = String(updated.stock);
          statusSel.value = updated.status;
          statusSel.className = `status-pill-select ${statusClass(updated.status)} row-status`;
          renderKpis();
        }
      };

      minusBtn?.addEventListener('click', () => applyStock(Number(stockInp.value) - 1));
      plusBtn?.addEventListener('click', () => applyStock(Number(stockInp.value) + 1));
      stockInp?.addEventListener('change', () => applyStock(stockInp.value));

      statusSel?.addEventListener('change', () => {
        store.updateProduct(sku, { status: statusSel.value });
        statusSel.className = `status-pill-select ${statusClass(statusSel.value)} row-status`;
        renderKpis();
        store.showToast(`Статус ${sku}: ${statusSel.value}`);
      });

      editBtn?.addEventListener('click', () => openProductModal(store.getProductBySku(sku)));

      delBtn?.addEventListener('click', () => {
        const res = store.deleteProduct(sku);
        renderAll();
        if (res) {
          store.showToast(`Удалено: ${res.removed.name}`, 'Отменить', () => {
            store.restoreProduct(res.removed, res.index);
            renderAll();
          });
        }
      });
    });
  }

  function renderLatestOrderBanner() {
    const orders = store.getOrders();
    if (!orders.length) {
      els.latestOrderBanner.hidden = true;
      return;
    }
    els.latestOrderBanner.hidden = false;
    const latest = orders[0];
    els.latestOrderBanner.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <span style="font-size:18px;font-weight:600">Новый заказ #${latest.id}</span>
          <span class="demo-badge mono" style="font-size:11px">${store.escapeHtml(latest.createdAt)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px;margin-top:6px;flex-wrap:wrap">
          <span>${store.escapeHtml(latest.customerName)}</span>
          <span class="utility-divider" aria-hidden="true"></span>
          <span class="mono tabular-nums" style="color:var(--on-surface-variant)">${store.escapeHtml(latest.customerPhone)}</span>
        </div>
      </div>

      <div class="order-sku-chips">
        ${latest.items.slice(0, 4).map((it) => `<span class="order-sku-chip">${store.escapeHtml(it.sku)} x ${it.qty}</span>`).join('')}
        <span style="font-size:13px;color:var(--on-surface-variant)">${latest.items.length} поз.</span>
      </div>

      <div style="display:flex;align-items:center;gap:16px">
        <div style="text-align:right">
          <span class="kpi-label">Итого по заказу</span>
          <span class="mono tabular-nums" style="font-size:18px;font-weight:600">${store.formatRub(latest.total)}</span>
        </div>
        <select id="banner-order-status" aria-label="Статус заказа #${latest.id}" class="status-pill-select ${orderStatusClass(latest.status)}">
          <option value="Новый" ${latest.status === 'Новый' ? 'selected' : ''}>Новый</option>
          <option value="В работе" ${latest.status === 'В работе' ? 'selected' : ''}>В работе</option>
          <option value="Выполнен" ${latest.status === 'Выполнен' ? 'selected' : ''}>Выполнен</option>
        </select>
      </div>
    `;

    document.getElementById('banner-order-status')?.addEventListener('change', (e) => {
      store.updateOrderStatus(latest.id, e.target.value);
      renderAll();
      store.showToast(`Статус заказа #${latest.id}: ${e.target.value}`);
    });
  }

  function renderOrdersTable() {
    const filterVal = els.ordersStatusFilter.value;
    const orders = store.getOrders().filter((o) => filterVal === 'all' || o.status === filterVal);

    if (!orders.length) {
      els.ordersTbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--on-surface-variant)">Заказов с таким статусом пока нет</td></tr>';
      return;
    }

    els.ordersTbody.innerHTML = orders.map((o) => `
      <tr>
        <td>
          <span class="admin-prod-title mono">#${o.id}</span>
          <span class="admin-prod-sub">${store.escapeHtml(o.createdAt)}</span>
        </td>
        <td>
          <span class="admin-prod-title">${store.escapeHtml(o.customerName)}</span>
          <span class="admin-prod-sub mono tabular-nums">${store.escapeHtml(o.customerPhone)}</span>
          ${o.comment ? `<span class="admin-prod-sub">${store.escapeHtml(o.comment)}</span>` : ''}
        </td>
        <td>
          <div class="order-sku-chips">
            ${o.items.map((it) => `<span class="order-sku-chip">${store.escapeHtml(it.sku)} · ${store.escapeHtml(it.name)} x ${it.qty}</span>`).join('')}
          </div>
        </td>
        <td class="mono tabular-nums" style="font-weight:600;white-space:nowrap">${store.formatRub(o.total)}</td>
        <td>
          <select class="status-pill-select ${orderStatusClass(o.status)} order-row-status" data-order-id="${o.id}" aria-label="Статус заказа #${o.id}">
            <option value="Новый" ${o.status === 'Новый' ? 'selected' : ''}>Новый</option>
            <option value="В работе" ${o.status === 'В работе' ? 'selected' : ''}>В работе</option>
            <option value="Выполнен" ${o.status === 'Выполнен' ? 'selected' : ''}>Выполнен</option>
          </select>
        </td>
      </tr>
    `).join('');

    els.ordersTbody.querySelectorAll('.order-row-status').forEach((sel) => {
      sel.addEventListener('change', () => {
        store.updateOrderStatus(sel.dataset.orderId, sel.value);
        renderAll();
        store.showToast(`Заказ #${sel.dataset.orderId}: ${sel.value}`);
      });
    });
  }

  function switchTab(tab) {
    activeTab = tab;
    els.tabProductsBtn.classList.toggle('is-active', tab === 'products');
    els.tabOrdersBtn.classList.toggle('is-active', tab === 'orders');
    els.tabIntegrationsBtn?.classList.toggle('is-active', tab === 'integrations');
    els.sectionProducts.hidden = tab !== 'products';
    els.sectionOrders.hidden = tab !== 'orders';
    if (els.sectionIntegrations) els.sectionIntegrations.hidden = tab !== 'integrations';
  }

  function renderWebhookPreview() {
    if (!els.crmWebhookPreview) return;
    const latest = store.getOrders()[0];
    if (!latest) {
      els.crmWebhookPreview.textContent = '{}';
      return;
    }
    const payload = {
      event: 'order.created',
      source: 'forma-sveta',
      targets: ['amocrm', 'bitrix24', 'moysklad', 'telegram'],
      order: {
        id: latest.id,
        status: latest.status,
        createdAt: latest.createdAt,
        customer: {
          name: latest.customerName,
          phone: latest.customerPhone,
          comment: latest.comment || ''
        },
        items: latest.items.map((it) => ({
          sku: it.sku,
          name: it.name,
          qty: it.qty,
          priceRub: it.price
        })),
        totalRub: latest.total
      }
    };
    els.crmWebhookPreview.textContent = JSON.stringify(payload, null, 2);
  }

  function updateBulkNote() {
    const cat = els.bulkCat.value;
    const count = store.getProducts().filter((p) => cat === 'all' || p.category === cat).length;
    const pct = Number(els.bulkPercent.value) || 0;
    const sign = pct > 0 ? `+${pct}%` : `${pct}%`;
    els.bulkImpactNote.textContent = `Изменение (${sign}) затронет ${store.productWord(count)}. Новые цены сразу появятся в каталоге.`;
  }

  function openProductModal(prod = null) {
    editingSku = prod ? prod.sku : null;
    els.productModalTitle.textContent = prod ? `Редактировать ${prod.sku}` : 'Добавить новый товар';
    els.pmSku.value = prod ? prod.sku : `FS-NEW-${String(Math.floor(100 + Math.random() * 899))}`;
    els.pmSku.readOnly = Boolean(prod);
    els.pmCat.value = prod ? prod.category : 'track';
    els.pmName.value = prod ? prod.name : '';
    els.pmSeries.value = prod ? prod.series : 'Серия Studio';
    els.pmKelvin.value = prod ? prod.kelvin : '3000K';
    els.pmFinish.value = prod ? prod.finish : 'Черный матовый';
    els.pmIp.value = prod ? prod.ip : 'IP20';
    els.pmWatt.value = prod ? prod.wattage : 15;
    els.pmPrice.value = prod ? prod.price : 9900;
    els.pmStock.value = prod ? prod.stock : 10;
    els.pmPhoto.value = prod ? prod.photo : 'assets/prod-track-linear.svg';
    els.productModal.hidden = false;
  }

  function renderAll() {
    renderKpis();
    renderProductsTable();
    renderLatestOrderBanner();
    renderOrdersTable();
    renderWebhookPreview();
  }

  // Events
  els.tabProductsBtn?.addEventListener('click', () => switchTab('products'));
  els.tabOrdersBtn?.addEventListener('click', () => switchTab('orders'));
  els.tabIntegrationsBtn?.addEventListener('click', () => switchTab('integrations'));
  els.openIntegrationsBtn?.addEventListener('click', () => {
    switchTab('integrations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.querySelectorAll('.crm-switch').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('aria-checked') !== 'true';
      btn.setAttribute('aria-checked', String(next));
      const card = btn.closest('.integration-card');
      const pill = card?.querySelector('.crm-status-pill');
      const title = card?.querySelector('.integration-card-title')?.textContent || 'Интеграция';
      if (pill) {
        pill.textContent = next ? 'Подключено (демо)' : 'Отключено';
        pill.className = next ? 'demo-badge crm-status-pill' : 'status-pill-select status-pill-hidden crm-status-pill';
      }
      store.showToast(`${title}: ${next ? 'интеграция включена' : 'поставлена на паузу'}`);
    });
  });

  els.copyWebhookBtn?.addEventListener('click', async () => {
    const txt = els.crmWebhookPreview?.textContent || '';
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      // Clipboard fallback
    }
    store.showToast('JSON вебхука скопирован');
  });

  els.testWebhookBtn?.addEventListener('click', () => {
    const latest = store.getOrders()[0];
    const idLabel = latest ? `#${latest.id}` : '';
    store.showToast(`Тестовый вебхук заказа ${idLabel} отправлен (200 OK · демо)`);
  });
  els.searchInput?.addEventListener('input', renderProductsTable);
  els.catFilter?.addEventListener('change', renderProductsTable);
  els.statusFilter?.addEventListener('change', renderProductsTable);
  els.ordersStatusFilter?.addEventListener('change', renderOrdersTable);

  els.resetDemoBtn?.addEventListener('click', () => {
    store.resetDemo();
    renderAll();
    store.showToast('Демо-данные восстановлены (28 товаров и 5 заказов)');
  });

  // Bulk price modal
  els.bulkBtn?.addEventListener('click', () => {
    updateBulkNote();
    els.bulkModal.hidden = false;
  });
  els.closeBulkBtn?.addEventListener('click', () => { els.bulkModal.hidden = true; });
  els.bulkModal?.addEventListener('click', (e) => {
    if (e.target === els.bulkModal) els.bulkModal.hidden = true;
  });
  els.bulkCat?.addEventListener('change', updateBulkNote);
  els.bulkPercent?.addEventListener('input', updateBulkNote);
  document.querySelectorAll('.bulk-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      els.bulkPercent.value = btn.dataset.val;
      updateBulkNote();
    });
  });
  els.bulkForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const pct = Number(els.bulkPercent.value) || 0;
    const updated = store.bulkAdjustPrices(els.bulkCat.value, pct);
    els.bulkModal.hidden = true;
    renderAll();
    store.showToast(`Цены обновлены для ${store.productWord(updated)}`);
  });

  // Product modal
  els.addProductBtn?.addEventListener('click', () => openProductModal(null));
  els.closeProductModal?.addEventListener('click', () => { els.productModal.hidden = true; });
  els.productModal?.addEventListener('click', (e) => {
    if (e.target === els.productModal) els.productModal.hidden = true;
  });
  els.productForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const catId = els.pmCat.value;
    const catName = (cfg.categories.find((c) => c.id === catId) || {}).label || 'Трековые системы';
    const stockNum = Math.max(0, Number(els.pmStock.value) || 0);
    const payload = {
      sku: els.pmSku.value.trim(),
      name: els.pmName.value.trim(),
      series: els.pmSeries.value.trim() || 'Серия Studio',
      category: catId,
      categoryName: catName,
      kelvin: els.pmKelvin.value,
      finish: els.pmFinish.value,
      ip: els.pmIp.value,
      wattage: Math.max(0, Number(els.pmWatt.value) || 0),
      price: Math.max(100, Number(els.pmPrice.value) || 100),
      stock: stockNum,
      status: stockNum <= 2 ? 'Мало' : 'В наличии',
      photo: els.pmPhoto.value
    };
    if (editingSku) {
      store.updateProduct(editingSku, payload);
      store.showToast(`Товар ${editingSku} обновлен`);
    } else {
      store.addProduct(payload);
      store.showToast(`Товар ${payload.sku} добавлен в каталог`);
    }
    els.productModal.hidden = true;
    renderAll();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      els.bulkModal.hidden = true;
      els.productModal.hidden = true;
    }
  });

  store.initSharedShell({
    page: 'admin',
    onStateChange: renderAll
  });

  switchTab(activeTab);
  renderAll();
})();
