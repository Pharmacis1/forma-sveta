(() => {
  const cfg = window.FORMA_SVETA_CONFIG;
  if (!cfg) return;

  const STORAGE_KEY = 'forma_sveta_v1';

  const ICONS = {
    truck: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    tune: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>',
    menu: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    search: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.5" y2="16.5"/></svg>',
    close: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    heart: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20.5s-7.5-4.7-9.5-9.2C1.2 8.2 3 5 6.4 5c2 0 3.6 1 4.6 2.5C12 6 13.6 5 15.6 5 19 5 20.8 8.2 19.5 11.3c-2 4.5-7.5 9.2-7.5 9.2z"/></svg>',
    bag: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>',
    grid: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    list: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><line x1="8" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="8" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/></svg>',
    chevronDown: '<svg class="icon icon-sm chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    chevronRight: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>',
    arrowRight: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg>',
    send: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    plus: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    minus: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    edit: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',
    reset: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/></svg>',
    external: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    percent: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    box: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><polyline points="3.3 7 12 12 20.7 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>',
    checkCircle: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="9 12 11.2 14.2 15.5 9.8"/></svg>',
    alertTriangle: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10.3 3.9L1.8 18.5A2 2 0 0 0 3.5 21.5h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    home: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/></svg>',
    catalogGrid: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>',
    sort: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M7 4v16M7 4l-3 3M7 4l3 3"/><path d="M17 20V4M17 20l-3-3M17 20l3-3"/></svg>',
    phone: '<svg class="icon icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7A2 2 0 0 1 22 16.9z"/></svg>',
    arrowLeft: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>',
    bagSm: '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>'
  };

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRub(val) {
    return Math.round(Number(val) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function productWord(count) {
    const n = Math.abs(count);
    const mod100 = n % 100;
    const mod10 = n % 10;
    if (mod100 >= 11 && mod100 <= 19) return `${n} товаров`;
    if (mod10 === 1) return `${n} товар`;
    if (mod10 >= 2 && mod10 <= 4) return `${n} товара`;
    return `${n} товаров`;
  }

  function getSwatchClass(finish) {
    if (finish === 'Черный матовый') return 'swatch-black';
    if (finish === 'Белый матовый' || finish === 'Белый') return 'swatch-white';
    if (finish === 'Латунь') return 'swatch-brass';
    return 'swatch-graphite';
  }

  function createSeedState() {
    return {
      products: clone(cfg.products),
      cart: clone(cfg.initialCart),
      favorites: ['FS-TRK-014', 'FS-PND-028'],
      orders: clone(cfg.initialOrders),
      nextOrderId: 1043
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      const seed = createSeedState();
      return {
        products: Array.isArray(parsed.products) && parsed.products.length ? parsed.products : seed.products,
        cart: Array.isArray(parsed.cart) ? parsed.cart : seed.cart,
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : seed.favorites,
        orders: Array.isArray(parsed.orders) ? parsed.orders : seed.orders,
        nextOrderId: Number(parsed.nextOrderId) || seed.nextOrderId
      };
    } catch {
      return createSeedState();
    }
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore quota errors in private mode
    }
  }

  function normalizeStatusByStock(stock, currentStatus) {
    if (currentStatus === 'Скрыт') return 'Скрыт';
    if (Number(stock) <= 2) return 'Мало';
    return 'В наличии';
  }

  function getProducts() {
    return loadState().products;
  }

  function getVisibleProducts() {
    return getProducts().filter((p) => p.status !== 'Скрыт');
  }

  function getProductBySku(sku) {
    return getProducts().find((p) => p.sku === sku) || null;
  }

  function updateProduct(sku, patch) {
    const st = loadState();
    const idx = st.products.findIndex((p) => p.sku === sku);
    if (idx === -1) return null;
    const prev = st.products[idx];
    const next = { ...prev, ...patch };
    if (Object.prototype.hasOwnProperty.call(patch, 'stock') && !Object.prototype.hasOwnProperty.call(patch, 'status')) {
      next.status = normalizeStatusByStock(next.stock, prev.status);
    }
    st.products[idx] = next;
    saveState(st);
    return next;
  }

  function addProduct(product) {
    const st = loadState();
    const clean = {
      sku: product.sku,
      name: product.name,
      series: product.series || 'Серия Studio',
      category: product.category,
      categoryName: (cfg.categories.find((c) => c.id === product.category) || {}).label || 'Трековые системы',
      price: Math.max(100, Number(product.price) || 1000),
      stock: Math.max(0, Number(product.stock) || 0),
      status: product.status || (Number(product.stock) <= 2 ? 'Мало' : 'В наличии'),
      badge: product.badge || '',
      kelvin: product.kelvin || '3000K',
      finish: product.finish || 'Черный матовый',
      wattage: Math.max(0, Number(product.wattage) || 12),
      ip: product.ip || 'IP20',
      lumens: product.lumens || '1 100 лм',
      cri: product.cri || 'CRI 92+',
      beamAngle: product.beamAngle || '36°',
      voltage: product.voltage || '48 В DC',
      dims: product.dims || '180 × 28 × 45 мм',
      warranty: product.warranty || '3 года',
      popularity: Number(product.popularity) || 85,
      photo: product.photo || 'assets/prod-track-linear.svg',
      description: product.description || 'Архитектурный светильник из демо-каталога «Форма света».',
      compatibleSkus: Array.isArray(product.compatibleSkus) && product.compatibleSkus.length
        ? product.compatibleSkus
        : ['FS-ACC-101', 'FS-ACC-104', 'FS-ACC-108', 'FS-ACC-112']
    };
    st.products.unshift(clean);
    saveState(st);
    return clean;
  }

  function deleteProduct(sku) {
    const st = loadState();
    const idx = st.products.findIndex((p) => p.sku === sku);
    if (idx === -1) return null;
    const removed = st.products.splice(idx, 1)[0];
    st.cart = st.cart.filter((item) => item.sku !== sku);
    st.favorites = st.favorites.filter((id) => id !== sku);
    saveState(st);
    return { removed, index: idx };
  }

  function restoreProduct(product, index) {
    const st = loadState();
    if (st.products.some((p) => p.sku === product.sku)) return;
    const pos = Math.max(0, Math.min(st.products.length, index || 0));
    st.products.splice(pos, 0, product);
    saveState(st);
  }

  function bulkAdjustPrices(categoryId, percent) {
    const st = loadState();
    const factor = 1 + Number(percent) / 100;
    let updated = 0;
    st.products = st.products.map((p) => {
      if (categoryId !== 'all' && p.category !== categoryId) return p;
      updated += 1;
      const nextPrice = Math.max(500, Math.round((p.price * factor) / 100) * 100);
      return { ...p, price: nextPrice };
    });
    saveState(st);
    return updated;
  }

  function getCart() {
    const st = loadState();
    const map = new Map(st.products.map((p) => [p.sku, p]));
    return st.cart
      .map((item) => {
        const prod = map.get(item.sku);
        if (!prod) return null;
        return {
          ...item,
          name: prod.name,
          price: prod.price,
          photo: prod.photo,
          stock: prod.stock
        };
      })
      .filter(Boolean);
  }

  function getCartSummary() {
    const items = getCart();
    const count = items.reduce((acc, it) => acc + Number(it.qty || 1), 0);
    const total = items.reduce((acc, it) => acc + Number(it.price || 0) * Number(it.qty || 1), 0);
    return { items, count, total };
  }

  function addToCart(sku, qty = 1, variant = {}) {
    const st = loadState();
    const prod = st.products.find((p) => p.sku === sku);
    if (!prod) return getCartSummary();
    const kelvin = variant.kelvin || prod.kelvin;
    const finish = variant.finish || prod.finish;
    const existing = st.cart.find((c) => c.sku === sku && c.kelvin === kelvin && c.finish === finish);
    if (existing) {
      existing.qty += qty;
    } else {
      st.cart.push({ sku, qty, kelvin, finish });
    }
    saveState(st);
    return getCartSummary();
  }

  function updateCartQty(index, delta) {
    const st = loadState();
    if (!st.cart[index]) return getCartSummary();
    const nextQty = Number(st.cart[index].qty || 1) + delta;
    if (nextQty <= 0) {
      st.cart.splice(index, 1);
    } else {
      st.cart[index].qty = nextQty;
    }
    saveState(st);
    return getCartSummary();
  }

  function removeFromCart(index) {
    const st = loadState();
    st.cart.splice(index, 1);
    saveState(st);
    return getCartSummary();
  }

  function getOldPriceInfo(product) {
    if (!product || !product.badge) {
      return { hasDiscount: false, discountLabel: '', oldPrice: null };
    }
    const match = String(product.badge).trim().match(/^-(\d+)%$/);
    if (!match) {
      return { hasDiscount: false, discountLabel: '', oldPrice: null };
    }
    const pct = Number(match[1]);
    if (!pct || pct >= 100) {
      return { hasDiscount: false, discountLabel: '', oldPrice: null };
    }
    const oldPrice = Math.round((Number(product.price) / (1 - pct / 100)) / 100) * 100;
    return {
      hasDiscount: true,
      discountLabel: product.badge,
      oldPrice
    };
  }

  function clearCart() {
    const st = loadState();
    st.cart = [];
    saveState(st);
    return getCartSummary();
  }

  function getProductCartQty(sku, variant = null) {
    const st = loadState();
    return st.cart
      .filter((c) => {
        if (c.sku !== sku) return false;
        if (variant && variant.kelvin && c.kelvin !== variant.kelvin) return false;
        if (variant && variant.finish && c.finish !== variant.finish) return false;
        return true;
      })
      .reduce((sum, item) => sum + Number(item.qty || 1), 0);
  }

  function stepProductCartQty(sku, delta, variant = null) {
    const st = loadState();
    const prod = st.products.find((p) => p.sku === sku);
    if (!prod) return getCartSummary();

    let idx = -1;
    if (variant && variant.kelvin && variant.finish) {
      idx = st.cart.findIndex((c) => c.sku === sku && c.kelvin === variant.kelvin && c.finish === variant.finish);
    } else {
      idx = st.cart.findIndex((c) => c.sku === sku);
    }

    if (idx === -1) {
      if (delta > 0) {
        st.cart.push({
          sku,
          qty: delta,
          kelvin: (variant && variant.kelvin) || prod.kelvin,
          finish: (variant && variant.finish) || prod.finish
        });
      }
    } else {
      const nextQty = Number(st.cart[idx].qty || 1) + delta;
      if (nextQty <= 0) {
        st.cart.splice(idx, 1);
      } else {
        st.cart[idx].qty = nextQty;
      }
    }

    saveState(st);
    return getCartSummary();
  }

  function renderCardCartControl(sku) {
    const qty = getProductCartQty(sku);
    const safeSku = escapeHtml(sku);
    if (qty > 0) {
      return `
        <div class="card-cart-stepper" data-sku="${safeSku}">
          <button type="button" class="card-step-btn" data-step="-1" data-sku="${safeSku}" aria-label="Уменьшить количество">${ICONS.minus}</button>
          <button type="button" class="card-step-label tabular-nums" data-open-cart="1" title="Открыть корзину">${qty} в корзине</button>
          <button type="button" class="card-step-btn" data-step="1" data-sku="${safeSku}" aria-label="Увеличить количество">${ICONS.plus}</button>
        </div>
      `;
    }
    return `
      <button type="button" class="btn btn-primary btn-sm card-buy-btn add-card-cart" data-cart-sku="${safeSku}">
        ${ICONS.bagSm}
        <span>В корзину</span>
      </button>
    `;
  }

  function getFavorites() {
    return loadState().favorites;
  }

  function isFavorite(sku) {
    return getFavorites().includes(sku);
  }

  function toggleFavorite(sku) {
    const st = loadState();
    const idx = st.favorites.indexOf(sku);
    let active = false;
    if (idx === -1) {
      st.favorites.push(sku);
      active = true;
    } else {
      st.favorites.splice(idx, 1);
    }
    saveState(st);
    return { active, favorites: st.favorites };
  }

  function getOrders() {
    return loadState().orders;
  }

  function createOrder({ customerName, customerPhone, comment, items, clearCartAfter = true }) {
    const st = loadState();
    const orderItems = items.map((it) => {
      const prod = st.products.find((p) => p.sku === it.sku);
      const price = prod ? prod.price : Number(it.price || 0);
      const name = prod ? prod.name : it.name;
      if (prod && prod.stock > 0) {
        prod.stock = Math.max(0, prod.stock - Number(it.qty || 1));
        prod.status = normalizeStatusByStock(prod.stock, prod.status);
      }
      return {
        sku: it.sku,
        name,
        qty: Number(it.qty || 1),
        price,
        kelvin: it.kelvin || (prod && prod.kelvin) || '',
        finish: it.finish || (prod && prod.finish) || ''
      };
    });

    const total = orderItems.reduce((sum, it) => sum + it.price * it.qty, 0);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const order = {
      id: st.nextOrderId,
      createdAt: `Сегодня, ${hh}:${mm}`,
      customerName: (customerName || '').trim() || 'Алексей',
      customerPhone: (customerPhone || '').trim() || '+7 (926) 000-00-00',
      comment: (comment || '').trim(),
      items: orderItems,
      total,
      status: 'Новый'
    };

    st.nextOrderId += 1;
    st.orders.unshift(order);
    if (clearCartAfter) st.cart = [];
    saveState(st);
    return order;
  }

  function updateOrderStatus(orderId, status) {
    const st = loadState();
    const order = st.orders.find((o) => Number(o.id) === Number(orderId));
    if (!order) return null;
    order.status = status;
    saveState(st);
    return order;
  }

  function resetDemo() {
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  function buildOrderTelegramText(order) {
    const lines = [
      `Заказ #${order.id} с сайта «${cfg.brand.name}»`,
      '',
      `Покупатель: ${order.customerName}`,
      `Телефон: ${order.customerPhone}`
    ];
    if (order.comment) lines.push(`Комментарий: ${order.comment}`);
    lines.push('', 'Позиции:');
    order.items.forEach((it) => {
      const opts = [it.kelvin, it.finish].filter(Boolean).join(', ');
      lines.push(`- ${it.sku} ${it.name}${opts ? ` (${opts})` : ''} x ${it.qty} = ${formatRub(it.price * it.qty)}`);
    });
    lines.push('', `Итого: ${formatRub(order.total)}`);
    return lines.join('\n');
  }

  function buildBlueprintSvg(product) {
    const title = escapeHtml(product.name);
    const sku = escapeHtml(product.sku);
    const dims = escapeHtml(product.dims || '220 × 22 × 48 мм');
    const beam = escapeHtml(product.beamAngle || '36°');
    const watt = product.wattage ? `${product.wattage} Вт` : escapeHtml(product.voltage);
    return `
      <svg viewBox="0 0 640 480" xmlns="http://www.w3.org/2000/svg" class="pdp-blueprint-stage" role="img" aria-label="Технический чертеж ${title}">
        <rect width="640" height="480" fill="#F5F6F8"/>
        <g stroke="#E4E7EC" stroke-width="1">
          <line x1="64" y1="0" x2="64" y2="480"/><line x1="160" y1="0" x2="160" y2="480"/>
          <line x1="256" y1="0" x2="256" y2="480"/><line x1="352" y1="0" x2="352" y2="480"/>
          <line x1="448" y1="0" x2="448" y2="480"/><line x1="544" y1="0" x2="544" y2="480"/>
          <line x1="0" y1="80" x2="640" y2="80"/><line x1="0" y1="160" x2="640" y2="160"/>
          <line x1="0" y1="240" x2="640" y2="240"/><line x1="0" y1="320" x2="640" y2="320"/>
          <line x1="0" y1="400" x2="640" y2="400"/>
        </g>
        <!-- Main side orthographic frame -->
        <rect x="130" y="130" width="280" height="96" rx="4" fill="#FFFFFF" stroke="#111315" stroke-width="2"/>
        <rect x="148" y="226" width="244" height="14" fill="#ECEEF2" stroke="#111315" stroke-width="1.5"/>
        <!-- Light beam cone dashed -->
        <line x1="270" y1="240" x2="185" y2="380" stroke="#1D4ED8" stroke-width="1.5" stroke-dasharray="5 5"/>
        <line x1="270" y1="240" x2="355" y2="380" stroke="#1D4ED8" stroke-width="1.5" stroke-dasharray="5 5"/>
        <path d="M 222 320 A 90 90 0 0 0 318 320" fill="none" stroke="#1D4ED8" stroke-width="1.5"/>
        <text x="270" y="346" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#1D4ED8">${beam}</text>
        <!-- End profile cross-section -->
        <rect x="468" y="130" width="84" height="96" rx="4" fill="#FFFFFF" stroke="#111315" stroke-width="2"/>
        <rect x="486" y="176" width="48" height="36" fill="#ECEEF2" stroke="#111315" stroke-width="1.2"/>
        <!-- Dimension arrows -->
        <g stroke="#5B6472" stroke-width="1.3">
          <line x1="130" y1="92" x2="410" y2="92"/>
          <line x1="130" y1="84" x2="130" y2="122"/>
          <line x1="410" y1="84" x2="410" y2="122"/>
          <line x1="94" y1="130" x2="94" y2="240"/>
          <line x1="86" y1="130" x2="122" y2="130"/>
          <line x1="86" y1="240" x2="122" y2="240"/>
        </g>
        <text x="270" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#111315">${dims}</text>
        <text x="78" y="190" text-anchor="middle" transform="rotate(-90 78 190)" font-family="JetBrains Mono, monospace" font-size="11" fill="#5B6472">${watt} / ${escapeHtml(product.ip)}</text>
        <!-- Technical corner stamp -->
        <rect x="380" y="400" width="228" height="52" fill="#FFFFFF" stroke="#111315" stroke-width="1.5"/>
        <text x="394" y="422" font-family="JetBrains Mono, monospace" font-size="12" fill="#111315">${sku}</text>
        <text x="394" y="440" font-family="Inter, sans-serif" font-size="11" fill="#5B6472">${title}</text>
      </svg>
    `;
  }

  let toastRoot = null;
  function showToast(message, actionLabel, onAction) {
    if (!toastRoot) {
      toastRoot = document.createElement('div');
      toastRoot.className = 'toast-container';
      document.body.appendChild(toastRoot);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);
    if (actionLabel && typeof onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = actionLabel;
      btn.addEventListener('click', () => {
        onAction();
        toast.remove();
      });
      toast.appendChild(btn);
    }
    toastRoot.appendChild(toast);
    setTimeout(() => toast.remove(), 3800);
  }

  function syncHeaderBadges() {
    const { count, total } = getCartSummary();
    const favCount = getFavorites().length;
    const newOrdersCount = getOrders().filter((o) => o.status === 'Новый').length;

    const cartCountEl = document.getElementById('cart-count-badge');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const favCountEl = document.getElementById('fav-count-badge');
    if (cartCountEl) cartCountEl.textContent = String(count);
    if (cartSubtotalEl) cartSubtotalEl.textContent = formatRub(total);
    if (favCountEl) {
      favCountEl.textContent = String(favCount);
      favCountEl.hidden = favCount === 0;
    }

    const mobCartBadge = document.getElementById('mobile-cart-badge');
    const mobFavBadge = document.getElementById('mobile-fav-badge');
    const mobAdminBadge = document.getElementById('mobile-admin-badge');
    if (mobCartBadge) {
      mobCartBadge.textContent = String(count);
      mobCartBadge.hidden = count === 0;
    }
    if (mobFavBadge) {
      mobFavBadge.textContent = String(favCount);
      mobFavBadge.hidden = favCount === 0;
    }
    if (mobAdminBadge) {
      mobAdminBadge.textContent = String(newOrdersCount);
      mobAdminBadge.hidden = newOrdersCount === 0;
    }
  }

  function ensureOverlaysExist() {
    if (!document.getElementById('cart-drawer')) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = `
        <div id="fav-drawer" class="drawer-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="fav-drawer-title">
          <div class="drawer-panel">
            <div class="overlay-head">
              <h2 id="fav-drawer-title" class="overlay-title">Избранное</h2>
              <button type="button" id="close-fav-drawer" class="icon-square-btn" aria-label="Закрыть избранное">${ICONS.close}</button>
            </div>
            <div id="fav-drawer-body" class="overlay-body"></div>
          </div>
        </div>

        <div id="cart-drawer" class="drawer-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
          <div class="drawer-panel">
            <div class="overlay-head">
              <h2 id="cart-drawer-title" class="overlay-title">Корзина и оформление заказа</h2>
              <button type="button" id="close-cart-drawer" class="icon-square-btn" aria-label="Закрыть корзину">${ICONS.close}</button>
            </div>
            <div id="cart-drawer-body" class="overlay-body"></div>
            <div id="cart-drawer-foot" class="overlay-foot"></div>
          </div>
        </div>

        <div id="mobile-catalog-sheet" class="sheet-backdrop" hidden role="dialog" aria-modal="true" aria-labelledby="mobile-cat-title">
          <div class="sheet-panel">
            <div class="overlay-head">
              <h2 id="mobile-cat-title" class="overlay-title">Каталог и подбор</h2>
              <button type="button" id="close-mobile-cat" class="icon-square-btn" aria-label="Закрыть каталог">${ICONS.close}</button>
            </div>
            <div id="mobile-catalog-body" class="overlay-body"></div>
          </div>
        </div>
      `;
      document.body.appendChild(wrapper);
    }

    if (!document.getElementById('mobile-tabbar')) {
      const nav = document.createElement('nav');
      nav.id = 'mobile-tabbar';
      nav.className = 'mobile-tabbar';
      nav.setAttribute('aria-label', 'Мобильная навигация');
      nav.innerHTML = `
        <a href="index.html" id="mobile-tab-home" class="mobile-tab">
          ${ICONS.home}
          <span>Витрина</span>
        </a>
        <button type="button" id="mobile-tab-catalog" class="mobile-tab">
          ${ICONS.catalogGrid}
          <span>Каталог</span>
        </button>
        <button type="button" id="mobile-tab-fav" class="mobile-tab">
          <span class="mobile-tab-icon-wrap">
            ${ICONS.heart}
            <span id="mobile-fav-badge" class="mobile-tab-badge tabular-nums" hidden>0</span>
          </span>
          <span>Избранное</span>
        </button>
        <button type="button" id="mobile-tab-cart" class="mobile-tab">
          <span class="mobile-tab-icon-wrap">
            ${ICONS.bag}
            <span id="mobile-cart-badge" class="mobile-tab-badge is-primary tabular-nums" hidden>0</span>
          </span>
          <span>Корзина</span>
        </button>
        <a href="admin.html" id="mobile-tab-admin" class="mobile-tab">
          <span class="mobile-tab-icon-wrap">
            ${ICONS.tune}
            <span id="mobile-admin-badge" class="mobile-tab-badge tabular-nums" hidden>0</span>
          </span>
          <span>Админка</span>
        </a>
      `;
      document.body.appendChild(nav);
    }
  }

  function renderFavoritesDrawer() {
    const body = document.getElementById('fav-drawer-body');
    if (!body) return;
    const favIds = getFavorites();
    const products = favIds.map(getProductBySku).filter(Boolean);
    if (!products.length) {
      body.innerHTML = '<div class="empty-state"><p style="margin:0;color:var(--on-surface-variant)">Пока в избранном пусто. Нажмите на сердечко в карточке любого светильника.</p><a href="index.html" class="btn btn-primary btn-sm">Перейти в каталог</a></div>';
      return;
    }
    body.innerHTML = products.map((p) => `
      <div class="cart-item-row">
        <img src="${escapeHtml(p.photo)}" alt="${escapeHtml(p.name)}" class="cart-item-thumb">
        <div class="cart-item-info">
          <a href="product.html?id=${encodeURIComponent(p.sku)}" class="cart-item-title">${escapeHtml(p.name)}</a>
          <div class="cart-item-meta">${escapeHtml(p.sku)} · ${escapeHtml(p.kelvin)} · ${formatRub(p.price)}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm fav-add-cart" data-sku="${escapeHtml(p.sku)}">В корзину</button>
        <button type="button" class="icon-square-btn fav-remove-btn" data-sku="${escapeHtml(p.sku)}" aria-label="Убрать из избранного">${ICONS.close}</button>
      </div>
    `).join('');

    body.querySelectorAll('.fav-add-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        addToCart(btn.dataset.sku, 1);
        syncHeaderBadges();
        if (typeof window.__formaStateNotify === 'function') window.__formaStateNotify();
        showToast('Товар добавлен в корзину');
      });
    });

    body.querySelectorAll('.fav-remove-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleFavorite(btn.dataset.sku);
        syncHeaderBadges();
        renderFavoritesDrawer();
        if (typeof window.__formaStateNotify === 'function') window.__formaStateNotify();
      });
    });
  }

  function renderCartDrawer(createdOrder) {
    const body = document.getElementById('cart-drawer-body');
    const foot = document.getElementById('cart-drawer-foot');
    if (!body || !foot) return;

    if (createdOrder) {
      const tgText = buildOrderTelegramText(createdOrder);
      body.innerHTML = `
        <div class="demo-badge" style="align-self:flex-start"><span class="dot dot-sm"></span>Заказ #${createdOrder.id} отправлен в админку</div>
        <p style="margin:0;color:var(--on-surface-variant)">Мы сохранили заявку и списали остатки на складе. Откройте демо-админку, чтобы увидеть заказ во вкладке «Заказы и заявки».</p>
        <pre id="drawer-tg-text" class="tg-preview">${escapeHtml(tgText)}</pre>
      `;
      foot.innerHTML = `
        <button type="button" id="copy-order-tg" class="btn btn-primary btn-block">Скопировать заявку для Telegram</button>
        <a href="admin.html?tab=orders" class="btn btn-outline-primary btn-block">Открыть заказ #${createdOrder.id} в админке</a>
      `;
      document.getElementById('copy-order-tg')?.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(tgText);
        } catch {
          // Clipboard fallback
        }
        showToast('Текст заказа скопирован');
      });
      return;
    }

    const { items, total } = getCartSummary();
    if (!items.length) {
      body.innerHTML = '<div class="empty-state"><p style="margin:0;color:var(--on-surface-variant)">Корзина пуста. Добавьте светильники из каталога или со страницы товара.</p><a href="index.html" class="btn btn-primary btn-sm">Выбрать светильники</a></div>';
      foot.innerHTML = '';
      return;
    }

    body.innerHTML = `
      <div class="check-list">
        ${items.map((it, idx) => `
          <div class="cart-item-row">
            <img src="${escapeHtml(it.photo)}" alt="${escapeHtml(it.name)}" class="cart-item-thumb">
            <div class="cart-item-info">
              <a href="product.html?id=${encodeURIComponent(it.sku)}" class="cart-item-title">${escapeHtml(it.name)}</a>
              <div class="cart-item-meta">${escapeHtml(it.sku)} · ${escapeHtml(it.kelvin)} · ${escapeHtml(it.finish)}</div>
              <div class="mono tabular-nums" style="font-size:13px;font-weight:600;margin-top:4px">${formatRub(it.price * it.qty)}</div>
            </div>
            <div class="table-stock-stepper">
              <button type="button" class="table-step-btn cart-dec" data-idx="${idx}" aria-label="Уменьшить">${ICONS.minus}</button>
              <span class="mono tabular-nums" style="width:28px;text-align:center;font-size:12px">${it.qty}</span>
              <button type="button" class="table-step-btn cart-inc" data-idx="${idx}" aria-label="Увеличить">${ICONS.plus}</button>
            </div>
            <button type="button" class="icon-square-btn is-danger cart-del" data-idx="${idx}" aria-label="Удалить">${ICONS.trash}</button>
          </div>
        `).join('')}
      </div>

      <form id="cart-checkout-form" class="form-grid" style="padding-top:12px;border-top:1px solid var(--outline-variant)">
        <div class="form-field">
          <label class="field-label" for="cart-cust-name">Ваше имя</label>
          <input id="cart-cust-name" type="text" class="field-input" placeholder="Например, Екатерина" required>
        </div>
        <div class="form-field">
          <label class="field-label" for="cart-cust-phone">Телефон или Telegram</label>
          <input id="cart-cust-phone" type="text" class="field-input" placeholder="+7 (926) 555-12-34" required>
        </div>
        <div class="form-field form-field-full">
          <label class="field-label" for="cart-cust-comment">Комментарий по доставке или проекту</label>
          <input id="cart-cust-comment" type="text" class="field-input" placeholder="Самовывоз со склада или адрес доставки">
        </div>
      </form>
    `;

    foot.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span style="color:var(--on-surface-variant)">Итого к заказу</span>
        <span class="mono tabular-nums" style="font-size:20px;font-weight:600">${formatRub(total)}</span>
      </div>
      <button type="submit" form="cart-checkout-form" class="btn btn-primary btn-block">Оформить заказ и отправить в админку</button>
    `;

    body.querySelectorAll('.cart-dec').forEach((b) => {
      b.addEventListener('click', () => {
        updateCartQty(Number(b.dataset.idx), -1);
        syncHeaderBadges();
        renderCartDrawer();
        if (typeof window.__formaStateNotify === 'function') window.__formaStateNotify();
      });
    });
    body.querySelectorAll('.cart-inc').forEach((b) => {
      b.addEventListener('click', () => {
        updateCartQty(Number(b.dataset.idx), 1);
        syncHeaderBadges();
        renderCartDrawer();
        if (typeof window.__formaStateNotify === 'function') window.__formaStateNotify();
      });
    });
    body.querySelectorAll('.cart-del').forEach((b) => {
      b.addEventListener('click', () => {
        removeFromCart(Number(b.dataset.idx));
        syncHeaderBadges();
        renderCartDrawer();
        if (typeof window.__formaStateNotify === 'function') window.__formaStateNotify();
      });
    });

    document.getElementById('cart-checkout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const order = createOrder({
        customerName: document.getElementById('cart-cust-name').value,
        customerPhone: document.getElementById('cart-cust-phone').value,
        comment: document.getElementById('cart-cust-comment').value,
        items,
        clearCartAfter: true
      });
      syncHeaderBadges();
      renderCartDrawer(order);
      if (typeof window.__formaStateNotify === 'function') window.__formaStateNotify();
      showToast(`Заказ #${order.id} создан`);
    });
  }

  function closeAllOverlays() {
    const favDrawer = document.getElementById('fav-drawer');
    const cartDrawer = document.getElementById('cart-drawer');
    const mobileCatalogSheet = document.getElementById('mobile-catalog-sheet');
    const filterSidebar = document.getElementById('filter-sidebar');
    const filterBackdrop = document.getElementById('filter-backdrop');
    const sortSheet = document.getElementById('mobile-sort-sheet');
    if (favDrawer) favDrawer.hidden = true;
    if (cartDrawer) cartDrawer.hidden = true;
    if (mobileCatalogSheet) mobileCatalogSheet.hidden = true;
    if (filterSidebar) filterSidebar.classList.remove('is-open');
    if (filterBackdrop) filterBackdrop.hidden = true;
    if (sortSheet) sortSheet.hidden = true;
    document.getElementById('mobile-tab-catalog')?.classList.remove('is-active');
  }

  function openCartDrawer() {
    ensureOverlaysExist();
    closeAllOverlays();
    const cartDrawer = document.getElementById('cart-drawer');
    if (cartDrawer) {
      renderCartDrawer();
      cartDrawer.hidden = false;
    }
  }

  function initSharedShell(options = {}) {
    window.__formaStateNotify = options.onStateChange || null;
    ensureOverlaysExist();
    syncHeaderBadges();

    const catalogBtn = document.getElementById('catalog-menu-btn');
    const megaMenu = document.getElementById('mega-menu');
    const searchInput = document.getElementById('catalog-search');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const searchDropdown = document.getElementById('search-dropdown');
    const favBtn = document.getElementById('open-fav-btn');
    const favDrawer = document.getElementById('fav-drawer');
    const closeFavBtn = document.getElementById('close-fav-drawer');
    const cartBtn = document.getElementById('open-cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const closeCartBtn = document.getElementById('close-cart-drawer');

    const mobileHomeTab = document.getElementById('mobile-tab-home');
    const mobileCatalogTab = document.getElementById('mobile-tab-catalog');
    const mobileFavTab = document.getElementById('mobile-tab-fav');
    const mobileCartTab = document.getElementById('mobile-tab-cart');
    const mobileAdminTab = document.getElementById('mobile-tab-admin');
    const mobileCatalogSheet = document.getElementById('mobile-catalog-sheet');
    const mobileCatalogBody = document.getElementById('mobile-catalog-body');
    const closeMobileCatBtn = document.getElementById('close-mobile-cat');

    if (mobileHomeTab) mobileHomeTab.classList.toggle('is-active', options.page === 'catalog');
    if (mobileAdminTab) mobileAdminTab.classList.toggle('is-active', options.page === 'admin');

    function populateMobileCatalogSheet() {
      if (!mobileCatalogBody) return;
      const visible = getVisibleProducts();
      const counts = {};
      visible.forEach((p) => {
        counts[p.category] = (counts[p.category] || 0) + 1;
      });
      const catCards = cfg.categories.map((c) => {
        const cnt = c.id === 'all' ? visible.length : (counts[c.id] || 0);
        return `
          <a href="index.html?cat=${encodeURIComponent(c.id)}" class="sheet-cat-card" data-mcat="${escapeHtml(c.id)}">
            <span class="sheet-cat-title">${escapeHtml(c.label)}</span>
            <span class="sheet-cat-count tabular-nums">${productWord(cnt)}</span>
          </a>
        `;
      }).join('');
      const scenarioLinks = cfg.quickScenarios.map((s) => `
        <a href="${escapeHtml(s.href)}" class="mega-link">
          <span>${escapeHtml(s.label)}</span>
          <span class="mega-count">${escapeHtml(s.meta)}</span>
        </a>
      `).join('');

      mobileCatalogBody.innerHTML = `
        <div>
          <h3 class="mega-col-title">Разделы каталога</h3>
          <div class="sheet-cat-grid">${catCards}</div>
        </div>
        <div>
          <h3 class="mega-col-title">Быстрый подбор по задаче</h3>
          <div class="mega-list">${scenarioLinks}</div>
        </div>
        <div class="sheet-contact-card">
          <div class="sheet-contact-row">
            <a href="${escapeHtml(cfg.brand.phoneHref)}" class="utility-phone tabular-nums">${escapeHtml(cfg.brand.phone)}</a>
            <a href="admin.html" class="demo-admin-pill">${ICONS.tune} Демо-админка</a>
          </div>
          <div class="sheet-contact-note">${escapeHtml(cfg.brand.deliveryNote)} · ${escapeHtml(cfg.brand.hoursNote)}</div>
        </div>
      `;

      if (typeof options.onCategorySelect === 'function') {
        mobileCatalogBody.querySelectorAll('[data-mcat]').forEach((link) => {
          link.addEventListener('click', (e) => {
            e.preventDefault();
            options.onCategorySelect(link.dataset.mcat);
            closeAllOverlays();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
        });
      }
    }

    if (mobileHomeTab && options.page === 'catalog') {
      mobileHomeTab.addEventListener('click', (e) => {
        e.preventDefault();
        closeAllOverlays();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (mobileCatalogTab && mobileCatalogSheet) {
      mobileCatalogTab.addEventListener('click', () => {
        const willOpen = mobileCatalogSheet.hidden;
        closeAllOverlays();
        if (willOpen) {
          populateMobileCatalogSheet();
          mobileCatalogSheet.hidden = false;
          mobileCatalogTab.classList.add('is-active');
        }
      });
      closeMobileCatBtn?.addEventListener('click', () => {
        mobileCatalogSheet.hidden = true;
        mobileCatalogTab.classList.remove('is-active');
      });
      mobileCatalogSheet.addEventListener('click', (e) => {
        if (e.target === mobileCatalogSheet) {
          mobileCatalogSheet.hidden = true;
          mobileCatalogTab.classList.remove('is-active');
        }
      });
    }

    mobileFavTab?.addEventListener('click', () => {
      if (!favDrawer) return;
      const willOpen = favDrawer.hidden;
      closeAllOverlays();
      if (willOpen) {
        renderFavoritesDrawer();
        favDrawer.hidden = false;
      }
    });

    mobileCartTab?.addEventListener('click', () => {
      if (!cartDrawer) return;
      const willOpen = cartDrawer.hidden;
      closeAllOverlays();
      if (willOpen) {
        renderCartDrawer();
        cartDrawer.hidden = false;
      }
    });

    function populateMegaMenu() {
      if (!megaMenu) return;
      const visible = getVisibleProducts();
      const counts = {};
      visible.forEach((p) => {
        counts[p.category] = (counts[p.category] || 0) + 1;
      });
      const catLinks = cfg.categories.map((c) => {
        const cnt = c.id === 'all' ? visible.length : (counts[c.id] || 0);
        return `<li><a href="index.html?cat=${encodeURIComponent(c.id)}" class="mega-link" data-mega-cat="${escapeHtml(c.id)}"><span>${escapeHtml(c.label)}</span><span class="mega-count tabular-nums">${cnt}</span></a></li>`;
      }).join('');
      const scenarioLinks = cfg.quickScenarios.map((s) => `
        <li><a href="${escapeHtml(s.href)}" class="mega-link"><span>${escapeHtml(s.label)}</span><span class="mega-count">${escapeHtml(s.meta)}</span></a></li>
      `).join('');

      megaMenu.innerHTML = `
        <div>
          <h3 class="mega-col-title">Разделы каталога</h3>
          <ul class="mega-list">${catLinks}</ul>
        </div>
        <div>
          <h3 class="mega-col-title">Быстрый подбор по задаче</h3>
          <ul class="mega-list">${scenarioLinks}</ul>
        </div>
        <div class="mega-footer">
          <span>Подсказка: нажмите «/» в любом месте для мгновенного поиска по артикулу</span>
          <a href="admin.html" class="demo-admin-pill">${ICONS.tune} Демо-админка склада</a>
        </div>
      `;

      if (typeof options.onCategorySelect === 'function') {
        megaMenu.querySelectorAll('[data-mega-cat]').forEach((link) => {
          link.addEventListener('click', (e) => {
            e.preventDefault();
            options.onCategorySelect(link.dataset.megaCat);
            megaMenu.hidden = true;
            catalogBtn?.setAttribute('aria-expanded', 'false');
          });
        });
      }
    }

    if (catalogBtn && megaMenu) {
      populateMegaMenu();
      catalogBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        populateMegaMenu();
        const willOpen = megaMenu.hidden;
        megaMenu.hidden = !willOpen;
        catalogBtn.setAttribute('aria-expanded', String(willOpen));
        if (searchDropdown) searchDropdown.hidden = true;
      });
    }

    function renderSearchSuggestions(q) {
      if (!searchDropdown) return;
      const query = q.trim().toLowerCase();
      if (!query) {
        searchDropdown.hidden = true;
        return;
      }
      const matches = getVisibleProducts().filter((p) => {
        const hay = `${p.sku} ${p.name} ${p.series} ${p.categoryName} ${p.kelvin} ${p.finish} ${p.ip}`.toLowerCase();
        return hay.includes(query);
      });

      const top = matches.slice(0, 6);
      if (!top.length) {
        searchDropdown.innerHTML = '<div class="search-dd-head"><span>Ничего не найдено по запросу</span></div>';
        searchDropdown.hidden = false;
        return;
      }

      searchDropdown.innerHTML = `
        <div class="search-dd-head">
          <span>Найдено ${productWord(matches.length)}</span>
          <span class="mono">Enter - показать все</span>
        </div>
        ${top.map((p) => `
          <a href="product.html?id=${encodeURIComponent(p.sku)}" class="search-dd-item">
            <img src="${escapeHtml(p.photo)}" alt="${escapeHtml(p.name)}" class="search-dd-thumb">
            <div class="search-dd-info">
              <div class="search-dd-title">${escapeHtml(p.name)}</div>
              <div class="search-dd-meta">${escapeHtml(p.sku)} · ${p.wattage ? `${p.wattage} Вт · ` : ''}${escapeHtml(p.kelvin)} · ${escapeHtml(p.ip)}</div>
            </div>
            <div class="search-dd-right">
              <div class="search-dd-price tabular-nums">${formatRub(p.price)}</div>
              <div class="search-dd-stock tabular-nums ${p.stock <= 2 ? 'is-low' : ''}">${p.stock > 0 ? `${p.stock} шт.` : 'под заказ'}</div>
            </div>
          </a>
        `).join('')}
        <button type="button" id="search-dd-show-all" class="search-dd-all">Показать все результаты в каталоге (${matches.length})</button>
      `;
      searchDropdown.hidden = false;

      document.getElementById('search-dd-show-all')?.addEventListener('click', () => {
        searchDropdown.hidden = true;
        if (typeof options.onSearchSubmit === 'function') {
          options.onSearchSubmit(searchInput.value.trim());
        } else {
          window.location.href = `index.html?q=${encodeURIComponent(searchInput.value.trim())}`;
        }
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const val = searchInput.value;
        if (clearSearchBtn) clearSearchBtn.hidden = val.trim().length === 0;
        renderSearchSuggestions(val);
        if (typeof options.onSearchLive === 'function') {
          options.onSearchLive(val.trim());
        }
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (searchDropdown) searchDropdown.hidden = true;
          if (typeof options.onSearchSubmit === 'function') {
            options.onSearchSubmit(searchInput.value.trim());
          } else {
            window.location.href = `index.html?q=${encodeURIComponent(searchInput.value.trim())}`;
          }
        }
      });

      searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim()) renderSearchSuggestions(searchInput.value);
      });
    }

    if (clearSearchBtn && searchInput) {
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearSearchBtn.hidden = true;
        if (searchDropdown) searchDropdown.hidden = true;
        if (typeof options.onSearchSubmit === 'function') {
          options.onSearchSubmit('');
        }
      });
    }

    if (favBtn && favDrawer) {
      favBtn.addEventListener('click', () => {
        closeAllOverlays();
        renderFavoritesDrawer();
        favDrawer.hidden = false;
      });
      closeFavBtn?.addEventListener('click', () => { favDrawer.hidden = true; });
      favDrawer.addEventListener('click', (e) => {
        if (e.target === favDrawer) favDrawer.hidden = true;
      });
    }

    if (cartBtn && cartDrawer) {
      cartBtn.addEventListener('click', () => {
        openCartDrawer();
      });
      closeCartBtn?.addEventListener('click', () => { cartDrawer.hidden = true; });
      cartDrawer.addEventListener('click', (e) => {
        if (e.target === cartDrawer) cartDrawer.hidden = true;
      });
    }

    document.addEventListener('click', (e) => {
      if (megaMenu && !megaMenu.hidden && !megaMenu.contains(e.target) && !catalogBtn?.contains(e.target)) {
        megaMenu.hidden = true;
        catalogBtn?.setAttribute('aria-expanded', 'false');
      }
      if (searchDropdown && !searchDropdown.hidden && !searchDropdown.contains(e.target) && e.target !== searchInput) {
        searchDropdown.hidden = true;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        if (searchInput) {
          e.preventDefault();
          searchInput.focus();
        }
      } else if (e.key === 'Escape') {
        if (megaMenu) {
          megaMenu.hidden = true;
          catalogBtn?.setAttribute('aria-expanded', 'false');
        }
        if (searchDropdown) searchDropdown.hidden = true;
        closeAllOverlays();
      }
    });
  }

  window.FormaSvetaStore = {
    ICONS,
    escapeHtml,
    formatRub,
    productWord,
    getSwatchClass,
    getOldPriceInfo,
    getProducts,
    getVisibleProducts,
    getProductBySku,
    updateProduct,
    addProduct,
    deleteProduct,
    restoreProduct,
    bulkAdjustPrices,
    getCart,
    getCartSummary,
    getProductCartQty,
    stepProductCartQty,
    renderCardCartControl,
    openCartDrawer,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    getFavorites,
    isFavorite,
    toggleFavorite,
    getOrders,
    createOrder,
    updateOrderStatus,
    resetDemo,
    buildOrderTelegramText,
    buildBlueprintSvg,
    showToast,
    syncHeaderBadges,
    initSharedShell
  };
})();
