/* ==========================================================================
   Homey Hon (هومي هون) — Unified Multi-Page Prototype Script (SYP Only)
   - Strictly new Syrian Pounds (ل.س, redenominated — two zeros removed) across all items, cards, cart & receipts
   - Daily Rotating Buffet Menu (19 Dishes) + Add-ons + Study Café Drinks
   - 4 Prepaid Stamp Cards (5 & 10 Visits) with Interactive Stamp Slots
   - Persistent Cart Drawer & Checkout Flow (payment.html)
   - Registration & Digital "بطاقة هومي هون" Welcome Card (register.html)
   - Tuesday Voting Pop-up Modal & Dedicated Page Sync (vote.html) + Live QR
   ========================================================================== */

const CART_STORAGE_KEY = 'homeyhon_cart_syp_v2';
const USER_STORAGE_KEY = 'homeyhon_user_v1';
const VOTE_STORAGE_KEY = 'homeyhon_thursday_vote_v1';
const AUTO_MODAL_SEEN_KEY = 'homeyhon_vote_auto_shown_v1';
const STAMP10_STORAGE_KEY = 'homeyhon_study10_stamps_v1';
const FEEDBACK_STORAGE_KEY = 'homeyhon_feedback_v1';
const DELIVERY_FEE_SYP = 50;

const formatSYP = (amount) => `${Math.round(Number(amount) || 0)} ل.س`;

const safeGetStorage = (key) => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
};

const safeSetStorage = (key, value) => {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch (e) {
    // Ignore restricted storage errors
  }
};

/* 19 Daily Rotating Buffet Dishes — SYP Only */
const DAILY_MENU = {
  sat: {
    label: 'السبت',
    subtitle: 'أطباق السبت الاقتصادية في البوفيه — طاقة مثالية لعطلة الدراسة والعمل',
    dishes: [
      { id: 'dish-sat-1', name: 'مجدرة برغل', syp: 130, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-sat-2', name: 'سلطة فول مدمس', syp: 150, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-sat-3', name: 'برغل بحمص مع دبوس فروج', syp: 230, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  sun: {
    label: 'الأحد',
    subtitle: 'أطباق الأحد الساخنة في البوفيه — سكب مباشر بعلب كرتون فندقي',
    dishes: [
      { id: 'dish-sun-1', name: 'برغل ببندورة', syp: 150, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-sun-2', name: 'بطاطا بالصينية', syp: 190, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { id: 'dish-sun-3', name: 'رز ببازيلا مع دجاج مسحّب', syp: 240, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  mon: {
    label: 'الاثنين',
    subtitle: 'أطباق الاثنين الطازجة في البوفيه — بداية أسبوع مشبعة واقتصادية',
    dishes: [
      { id: 'dish-mon-1', name: 'بطاطا مهروسة مع ثوم وزيت وخبز مقمّر', syp: 120, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-mon-2', name: 'فاصوليا حب يخنة مع رز', syp: 180, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { id: 'dish-mon-3', name: 'رز وفروج', syp: 270, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  tue: {
    label: 'الثلاثاء (يوم التصويت ⭐)',
    subtitle: 'طبخة يختارها زبائن ومشتركو هومي هون بالتصويت الأسبوعي في البوفيه',
    isVoteDay: true,
    dishes: [
      { id: 'dish-tue-1', name: 'طبق نباتي فائز بالتصويت', syp: 130, tier: 'طبق التوفير • تصويت', tierClass: 'eco' },
      { id: 'dish-tue-2', name: 'شاكرية بالدجاج مع رز', syp: 270, tier: '★ طبق التصويت المميّز', tierClass: 'vote', featured: true }
    ]
  },
  wed: {
    label: 'الأربعاء',
    subtitle: 'أطباق الأربعاء المتنوعة في البوفيه — توازن مثالي لمنتصف الأسبوع',
    dishes: [
      { id: 'dish-wed-1', name: 'فاصوليا خضرا بزيت وبندورة', syp: 150, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-wed-2', name: 'سلطة تونة مشبعة', syp: 210, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { id: 'dish-wed-3', name: 'رز بفول مع دجاج مسحّب', syp: 230, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  thu: {
    label: 'الخميس',
    subtitle: 'أطباق الخميس البيتية في البوفيه — طبخات سورية دافئة ومغذّية',
    dishes: [
      { id: 'dish-thu-1', name: 'شوربة عدس', syp: 120, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-thu-2', name: 'سبانخ ورز', syp: 210, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { id: 'dish-thu-3', name: 'ملوخية ورز بالدجاج', syp: 250, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  fri: {
    label: 'الجمعة',
    subtitle: 'أطباق الجمعة الهادئة في البوفيه — خيارات خفيفة ووجبة غداء كاملة',
    dishes: [
      { id: 'dish-fri-1', name: 'خيار بلبن - صحن كبير', syp: 120, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-fri-2', name: 'سلطة خس وخيار - صحن كبير', syp: 120, tier: 'طبق التوفير', tierClass: 'eco' },
      { id: 'dish-fri-3', name: 'مسبحة حمص ولبن بطحينة', syp: 190, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { id: 'dish-fri-4', name: 'رز وفروج', syp: 270, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  }
};

/* Fixed Daily Side Add-ons — SYP Only */
const DAILY_ADDONS = [
  { id: 'addon-1', name: 'رغيف خبز إضافي أو مقمّر', syp: 30 },
  { id: 'addon-2', name: 'مخلل وزيتون وحامض', syp: 30 },
  { id: 'addon-3', name: 'صحن لبن أو عيران', syp: 40 },
  { id: 'addon-4', name: 'سلطة خس وخيار جانبية', syp: 50 },
  { id: 'addon-5', name: 'خيار بلبن جانبي', syp: 60 },
  { id: 'addon-6', name: 'حصة دجاج / دبوس فروج إضافي', syp: 100 }
];

/* Upper-Floor Study Café Drinks & Daily Study Passes — SYP Only */
const CAFE_DRINKS = [
  { id: 'drink-1', name: 'عبوة ماء (0.5 لتر)', icon: '💧', syp: 80 },
  { id: 'drink-2', name: 'كولا ومشروبات غازية', icon: '🥤', syp: 110 },
  { id: 'drink-3', name: 'شاي / متة', icon: '🍵', syp: 150 },
  { id: 'drink-4', name: 'قهوة تركية / نسكافيه', icon: '☕', syp: 150 },
  { id: 'drink-5', name: 'كابتشينو / مشروبات ساخنة خاصة', icon: '🥛', syp: 200, special: true }
];

const STUDY_PASSES = [
  {
    id: 'pass-student',
    tier: 'تذكرة الطالب 🎓',
    name: 'تذكرة الطالب اليومية — بدون مشروب',
    desc: 'دخول يومي للطلاب بدون مشروب — المشروبات تُدفع بشكل منفصل حسب الرغبة',
    syp: 100,
    full: false
  },
  {
    id: 'pass-basic',
    tier: 'الفئة الأساسية',
    name: 'تذكرة الدراسة اليومية — الفئة الأساسية',
    desc: 'دخول يومي + ماء أو كولا',
    syp: 230,
    full: false
  },
  {
    id: 'pass-full',
    tier: 'الفئة الكاملة ★',
    name: 'تذكرة الدراسة اليومية — الفئة الكاملة',
    desc: 'دخول يومي + مشروب ساخن مجاني',
    syp: 300,
    full: true
  }
];

/* 4 Prepaid Stamp Cards — SYP Only */
const PREPAID_CARDS = {
  'card-buffet-5': {
    id: 'card-buffet-5',
    name: 'بطاقة البوفيه — 5 وجبات (صالحة 60 يوماً)',
    syp: 1050,
    category: 'stamp-card',
    isStampCard: true
  },
  'card-buffet-10': {
    id: 'card-buffet-10',
    name: 'بطاقة البوفيه — 10 وجبات (صالحة 60 يوماً)',
    syp: 2000,
    category: 'stamp-card',
    isStampCard: true
  },
  'card-study-5': {
    id: 'card-study-5',
    name: 'بطاقة الدراسة — 5 زيارات (صالحة 60 يوماً)',
    syp: 1200,
    category: 'stamp-card',
    isStampCard: true
  },
  'card-study-10': {
    id: 'card-study-10',
    name: 'بطاقة الدراسة والعمل — 10 زيارات ★ + وجبة مجانية',
    syp: 2300,
    category: 'stamp-card',
    isStampCard: true
  }
};

/* Tuesday Voting Dishes — SYP Only */
const VOTE_DISHES = [
  { id: 'shakriyeh', name: 'شاكرية بالدجاج مع رز', emoji: '🍗', votes: 46, syp: 270 },
  { id: 'kabsa', name: 'كبسة دجاج', emoji: '🍛', votes: 29, syp: 270 },
  { id: 'mulukhiyah', name: 'ملوخية ورز بالدجاج', emoji: '🌿', votes: 22, syp: 250 },
  { id: 'fasolia', name: 'فاصولياء حب ورز', emoji: '🍲', votes: 14, syp: 180 }
];

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // 1. Toast Notification Helper
  // --------------------------------------------------------------------------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 4200);
  };

  // --------------------------------------------------------------------------
  // 2. Shared Sticky Navbar & Mobile Menu
  // --------------------------------------------------------------------------
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  window.addEventListener(
    'scroll',
    () => {
      if (navbar) navbar.classList.toggle('is-scrolled', window.scrollY > 20);
    },
    { passive: true }
  );

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 3. Shared User Greeting (Navbar + Registration Sync via localStorage)
  // --------------------------------------------------------------------------
  const getSavedUser = () => {
    const raw = safeGetStorage(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  };

  const syncUserGreeting = () => {
    const user = getSavedUser();
    document.querySelectorAll('[data-user-greeting]').forEach((pill) => {
      if (user && user.name) {
        pill.textContent = `أهلاً، ${user.name}`;
        pill.hidden = false;
      } else {
        pill.hidden = true;
      }
    });
  };
  syncUserGreeting();

  // --------------------------------------------------------------------------
  // 4. Shared Cart State (Strictly SYP — Persisted in localStorage)
  // --------------------------------------------------------------------------
  let cart = [];
  const loadCart = () => {
    const raw = safeGetStorage(CART_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  };

  const saveCart = () => {
    safeSetStorage(CART_STORAGE_KEY, JSON.stringify(cart));
  };

  cart = loadCart();

  const addToCart = (item) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        syp: Number(item.syp) || 0,
        qty: 1,
        category: item.category || 'meal',
        isStampCard: Boolean(item.isStampCard)
      });
    }
    saveCart();
    renderAllCartViews();
    showToast(`تمت إضافة «${item.name}» (${formatSYP(item.syp)}) إلى السلة 🛒`);
  };

  const updateCartQty = (id, delta) => {
    const idx = cart.findIndex((c) => c.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart();
    renderAllCartViews();
  };

  const clearCart = () => {
    cart = [];
    saveCart();
    renderAllCartViews();
  };

  const getCartTotals = () => {
    const itemCount = cart.reduce((sum, c) => sum + c.qty, 0);
    const mealCount = cart.filter((c) => c.category === 'meal').reduce((sum, c) => sum + c.qty, 0);
    const subtotal = cart.reduce((sum, c) => sum + c.syp * c.qty, 0);
    const hasStampCard = cart.some((c) => c.isStampCard);
    return { itemCount, mealCount, subtotal, hasStampCard };
  };

  // Cart Drawer Elements
  const cartDrawer = document.getElementById('cartDrawer');
  const cartDrawerClose = document.getElementById('cartDrawerClose');
  const cartDrawerItems = document.getElementById('cartDrawerItems');
  const cartDrawerTotal = document.getElementById('cartDrawerTotal');
  const cartDrawerClear = document.getElementById('cartDrawerClear');

  const openCartDrawer = () => {
    if (!cartDrawer) return;
    renderAllCartViews();
    cartDrawer.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  const closeCartDrawer = () => {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  document.querySelectorAll('[data-open-cart]').forEach((btn) => {
    btn.addEventListener('click', openCartDrawer);
  });
  if (cartDrawerClose) cartDrawerClose.addEventListener('click', closeCartDrawer);
  if (cartDrawer) {
    cartDrawer.addEventListener('click', (e) => {
      if (e.target === cartDrawer) closeCartDrawer();
    });
  }
  if (cartDrawerClear) {
    cartDrawerClear.addEventListener('click', () => {
      clearCart();
      showToast('تم إفراغ سلة الطلبات.');
    });
  }

  // Checkout Summary Elements (payment.html)
  const checkoutItemsList = document.getElementById('checkoutItemsList');
  const checkoutQuickAdd = document.getElementById('checkoutQuickAdd');
  const checkoutStampNote = document.getElementById('checkoutStampNote');
  const checkoutSubtotal = document.getElementById('checkoutSubtotal');
  const checkoutDeliveryFee = document.getElementById('checkoutDeliveryFee');
  const checkoutGrandTotal = document.getElementById('checkoutGrandTotal');
  const checkoutClearBtn = document.getElementById('checkoutClearBtn');
  const deliveryOptionFee = document.getElementById('deliveryOptionFee');

  const getSelectedFulfillment = () => {
    const checked = document.querySelector('input[name="fulfillment"]:checked');
    return checked ? checked.value : 'takeaway';
  };

  const computeDeliveryFee = () => {
    const mode = getSelectedFulfillment();
    const { itemCount, mealCount, subtotal } = getCartTotals();
    if (mode !== 'delivery' || subtotal === 0) return 0;
    if (mealCount >= 3 || itemCount >= 3) return 0;
    return DELIVERY_FEE_SYP;
  };

  const renderCartRowsHtml = () => {
    if (cart.length === 0) {
      return `
        <div class="cart-empty-state">
          <span aria-hidden="true">🍽️</span>
          <p>سلتك فارغة حالياً.</p>
          <a href="menu.html" class="btn btn-navy btn-sm">تصفح المنيو اليومي</a>
        </div>
      `;
    }
    return cart
      .map(
        (item) => `
          <div class="cart-row" data-cart-row="${item.id}">
            <div class="cart-row-info">
              <strong>${item.name}</strong>
              <span class="ltr-num">${formatSYP(item.syp)} × ${item.qty} = <b>${formatSYP(item.syp * item.qty)}</b></span>
            </div>
            <div class="cart-qty-ctrl">
              <button type="button" class="qty-btn" data-qty-delta="-1" data-qty-id="${item.id}" aria-label="إنقاص الكمية">−</button>
              <span class="qty-val ltr-num">${item.qty}</span>
              <button type="button" class="qty-btn" data-qty-delta="1" data-qty-id="${item.id}" aria-label="زيادة الكمية">+</button>
            </div>
          </div>
        `
      )
      .join('');
  };

  const renderAllCartViews = () => {
    const { itemCount, mealCount, subtotal, hasStampCard } = getCartTotals();

    document.querySelectorAll('[data-cart-count]').forEach((badge) => {
      badge.textContent = String(itemCount);
    });

    if (cartDrawerItems) {
      cartDrawerItems.innerHTML = renderCartRowsHtml();
    }
    if (cartDrawerTotal) {
      cartDrawerTotal.textContent = formatSYP(subtotal);
    }
    if (cartDrawerClear) {
      cartDrawerClear.hidden = cart.length === 0;
    }

    // Checkout page sync
    if (checkoutItemsList) {
      checkoutItemsList.innerHTML = renderCartRowsHtml();
      const fee = computeDeliveryFee();
      const grand = subtotal + fee;

      if (checkoutQuickAdd) checkoutQuickAdd.hidden = cart.length > 0;
      if (checkoutClearBtn) checkoutClearBtn.hidden = cart.length === 0;
      if (checkoutStampNote) checkoutStampNote.hidden = !hasStampCard;
      if (checkoutSubtotal) checkoutSubtotal.textContent = formatSYP(subtotal);
      if (checkoutDeliveryFee) {
        checkoutDeliveryFee.textContent = fee === 0 ? 'مجاني (0 ل.س)' : formatSYP(fee);
      }
      if (checkoutGrandTotal) checkoutGrandTotal.textContent = formatSYP(grand);
      if (deliveryOptionFee) {
        deliveryOptionFee.textContent = mealCount >= 3 || itemCount >= 3 ? 'مجاني ★' : formatSYP(DELIVERY_FEE_SYP);
      }
    }
  };

  // Delegated +/- clicks for both Cart Drawer and Checkout Summary
  document.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('[data-qty-delta]');
    if (qtyBtn) {
      const id = qtyBtn.getAttribute('data-qty-id');
      const delta = Number(qtyBtn.getAttribute('data-qty-delta'));
      updateCartQty(id, delta);
    }
  });

  if (checkoutClearBtn) {
    checkoutClearBtn.addEventListener('click', () => {
      clearCart();
      showToast('تم إفراغ سلة الطلبات.');
    });
  }

  // --------------------------------------------------------------------------
  // 5. Home Page — Rectangle 01 Dual-Floor Toggle & Today's Sample Dishes
  // --------------------------------------------------------------------------
  const switchBtns = document.querySelectorAll('[data-floor-view]');
  const floorsGrid = document.getElementById('floorsGrid');
  const floorCards = document.querySelectorAll('[data-floor-card]');

  switchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-floor-view');
      switchBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      if (floorsGrid) {
        if (view === 'both') {
          floorsGrid.classList.remove('is-single');
          floorCards.forEach((c) => c.classList.remove('is-hidden'));
        } else {
          floorsGrid.classList.add('is-single');
          floorCards.forEach((c) => {
            c.classList.toggle('is-hidden', c.getAttribute('data-floor-card') !== view);
          });
        }
      }
    });
  });

  // Home Page Sample Today's Dishes (Rectangle 03)
  const homeTodayDishes = document.getElementById('homeTodayDishes');
  const homeTodayHeading = document.getElementById('homeTodayHeading');
  if (homeTodayDishes) {
    const dayMap = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const todayKey = dayMap[new Date().getDay()] || 'sun';
    const todayData = DAILY_MENU[todayKey] || DAILY_MENU.sun;

    if (homeTodayHeading) {
      homeTodayHeading.textContent = `أطباق اليوم في البوفيه — ${todayData.label}`;
    }

    homeTodayDishes.innerHTML = todayData.dishes
      .slice(0, 3)
      .map(
        (dish) => `
          <article class="dish-card ${dish.featured ? 'dish-card--vote' : ''}">
            <div>
              <span class="dish-tier-pill dish-tier-pill--${dish.tierClass}">${dish.tier}</span>
              <h4 class="dish-name">${dish.name}</h4>
            </div>
            <div class="dish-prices dish-prices--syp-only">
              <span class="price-syp-pill ltr-num">${formatSYP(dish.syp)}</span>
              <button type="button" class="add-cart-btn" data-add-item-id="${dish.id}" data-add-name="${dish.name}" data-add-syp="${dish.syp}" data-add-cat="meal">+ أضف للطلب</button>
            </div>
          </article>
        `
      )
      .join('');
  }

  // --------------------------------------------------------------------------
  // 6. Menu Page (menu.html) — Mode Switcher, 7-Day Tabs, Add-ons & Café
  // --------------------------------------------------------------------------
  const menuModeBtns = document.querySelectorAll('#menuModeTabs [data-menu-mode]');
  const menuModePanels = document.querySelectorAll('[data-menu-panel]');

  menuModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-menu-mode');
      menuModeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      menuModePanels.forEach((panel) => {
        const key = panel.getAttribute('data-menu-panel');
        panel.classList.toggle('is-hidden', mode !== 'all' && key !== mode);
      });
    });
  });

  const dayTabs = document.querySelectorAll('#dayTabs [data-day]');
  const dayBoard = document.getElementById('dayBoard');
  const addonsGrid = document.getElementById('addonsGrid');
  const cafeDrinksGrid = document.getElementById('cafeDrinksGrid');
  const studyPassGrid = document.getElementById('studyPassGrid');

  if (addonsGrid) {
    addonsGrid.innerHTML = DAILY_ADDONS.map(
      (item) => `
        <div class="addon-chip">
          <div>
            <span class="addon-name">${item.name}</span>
            <span class="addon-syp-main ltr-num">${formatSYP(item.syp)}</span>
          </div>
          <button type="button" class="add-cart-btn add-cart-btn--sm" data-add-item-id="${item.id}" data-add-name="${item.name}" data-add-syp="${item.syp}" data-add-cat="addon">+ أضف</button>
        </div>
      `
    ).join('');
  }

  if (cafeDrinksGrid) {
    cafeDrinksGrid.innerHTML = CAFE_DRINKS.map(
      (drink) => `
        <div class="cafe-drink-card ${drink.special ? 'cafe-drink-card--special' : ''}">
          <div class="cafe-drink-info">
            <span class="cafe-drink-icon" aria-hidden="true">${drink.icon}</span>
            <div>
              <span class="cafe-drink-name">${drink.name}</span>
              <span class="cafe-syp-main ltr-num">${formatSYP(drink.syp)}</span>
            </div>
          </div>
          <button type="button" class="add-cart-btn add-cart-btn--sm" data-add-item-id="${drink.id}" data-add-name="${drink.name}" data-add-syp="${drink.syp}" data-add-cat="drink">+ أضف</button>
        </div>
      `
    ).join('');
  }

  if (studyPassGrid) {
    studyPassGrid.innerHTML = STUDY_PASSES.map(
      (pass) => `
        <div class="study-pass-card ${pass.full ? 'study-pass-card--full' : ''}">
          <div class="study-pass-top">
            <div>
              <span class="study-pass-tier ${pass.full ? 'study-pass-tier--full' : ''}">${pass.tier}</span>
              <p>${pass.desc}</p>
            </div>
            <div class="study-pass-price">
              <span class="price-syp-pill ltr-num">${formatSYP(pass.syp)}</span>
            </div>
          </div>
          <div style="margin-top: 0.85rem;">
            <button type="button" class="add-cart-btn ${pass.full ? 'add-cart-btn--yellow' : ''}" style="width: 100%;" data-add-item-id="${pass.id}" data-add-name="${pass.name}" data-add-syp="${pass.syp}" data-add-cat="pass">+ أضف للطلب</button>
          </div>
        </div>
      `
    ).join('');
  }

  const renderDayMenu = (dayKey) => {
    const data = DAILY_MENU[dayKey] || DAILY_MENU.sun;
    if (!dayBoard) return;

    const gridClass = data.dishes.length === 2 ? 'is-two' : data.dishes.length === 4 ? 'is-four' : '';
    const dishesMarkup = data.dishes
      .map(
        (dish) => `
          <article class="dish-card ${dish.featured ? 'dish-card--vote' : ''}">
            <div>
              <span class="dish-tier-pill dish-tier-pill--${dish.tierClass}">${dish.tier}</span>
              <h4 class="dish-name">${dish.name}</h4>
            </div>
            <div class="dish-prices dish-prices--syp-only">
              <span class="price-syp-pill ltr-num">${formatSYP(dish.syp)}</span>
              <button type="button" class="add-cart-btn" data-add-item-id="${dish.id}" data-add-name="${dish.name}" data-add-syp="${dish.syp}" data-add-cat="meal">+ أضف للطلب</button>
            </div>
          </article>
        `
      )
      .join('');

    const voteDayCta = data.isVoteDay
      ? `
        <div class="vote-day-cta-bar">
          <p><strong>شارك باختيار طبخة الثلاثاء القادم!</strong> صوتك بيحدد شو رح نطبخ الأسبوع الجاي في البوفيه.</p>
          <button type="button" class="btn btn-yellow btn-sm" data-open-vote>
            <span aria-hidden="true">🗳️</span>
            <span>صوّت لطبخة الثلاثاء القادم</span>
          </button>
        </div>
      `
      : '';

    dayBoard.innerHTML = `
      <div class="day-board-head">
        <div>
          <h3 class="day-board-title">منيو البوفيه — يوم ${data.label}</h3>
          <p class="day-board-sub">${data.subtitle}</p>
        </div>
      </div>
      <div class="day-dishes-grid ${gridClass}">
        ${dishesMarkup}
      </div>
      ${voteDayCta}
    `;

    dayBoard.querySelectorAll('[data-open-vote]').forEach((btn) => {
      btn.addEventListener('click', () => openVoteModal());
    });
  };

  if (dayTabs.length > 0 && dayBoard) {
    dayTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const dayKey = tab.getAttribute('data-day');
        dayTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        renderDayMenu(dayKey);
      });
    });
    renderDayMenu('sun');
  }

  // Global Delegated Add-to-Cart Handler (Works across index.html & menu.html)
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-item-id]');
    if (!addBtn) return;
    addToCart({
      id: addBtn.getAttribute('data-add-item-id'),
      name: addBtn.getAttribute('data-add-name'),
      syp: Number(addBtn.getAttribute('data-add-syp')),
      category: addBtn.getAttribute('data-add-cat') || 'meal',
      isStampCard: false
    });
  });

  // --------------------------------------------------------------------------
  // 7. Prepaid Stamp Cards Page (packages.html) — Delegated Clicks & Checkout
  // --------------------------------------------------------------------------
  const prepaidRoot = document.getElementById('prepaid-cards-root');
  if (prepaidRoot) {
    const study10Card = document.getElementById('student-stamp-card');
    const study10Status = document.getElementById('stamp-status-text');
    const study10RewardSlot = document.getElementById('stamp-reward-slot');
    const study10Confetti = document.getElementById('stampConfettiLayer');

    let study10Stamps = Array(10).fill(false);
    let study10WasComplete = false;

    try {
      const saved = safeGetStorage(STAMP10_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 10) {
          study10Stamps = parsed.map(Boolean);
        }
      }
    } catch (e) {
      // ignore
    }

    const triggerMiniConfetti = (layer) => {
      if (!layer) return;
      layer.innerHTML = '';
      const colors = ['#F4C430', '#D64045', '#D6E4EC', '#6BBF8A', '#FFFFFF'];
      for (let i = 0; i < 28; i += 1) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 94 + 3}%`;
        piece.style.backgroundColor = colors[i % colors.length];
        piece.style.animationDelay = `${(Math.random() * 0.3).toFixed(2)}s`;
        layer.appendChild(piece);
      }
      setTimeout(() => {
        if (layer) layer.innerHTML = '';
      }, 2000);
    };

    const renderStudy10 = (fromUser = false) => {
      if (!study10Card) return;
      study10Card.querySelectorAll('.stamp-slot[data-stamp-index]').forEach((btn) => {
        const idx = Number(btn.getAttribute('data-stamp-index')) - 1;
        const active = Boolean(study10Stamps[idx]);
        btn.classList.toggle('is-stamped', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      const count = study10Stamps.filter(Boolean).length;
      const remaining = 10 - count;
      const isComplete = remaining === 0;

      if (isComplete) {
        const msg = '🎉 مبروك! أكملت 10 أختام — ربحت وجبة بوفيه مجانية! قدّم البطاقة للكاشير للاستبدال.';
        if (study10Status) {
          study10Status.textContent = msg;
          study10Status.classList.add('is-complete');
        }
        if (study10RewardSlot) study10RewardSlot.classList.add('is-unlocked');
        if (fromUser && !study10WasComplete) {
          triggerMiniConfetti(study10Confetti);
          showToast(msg);
        }
      } else {
        const word = remaining === 1 ? 'زيارة واحدة' : remaining === 2 ? 'زيارتان' : `${remaining} زيارات`;
        if (study10Status) {
          study10Status.textContent = `متبقي ${word} على الوجبة المجانية من البوفيه`;
          study10Status.classList.remove('is-complete');
        }
        if (study10RewardSlot) study10RewardSlot.classList.remove('is-unlocked');
      }
      study10WasComplete = isComplete;
    };

    prepaidRoot.addEventListener('click', (event) => {
      // A. Select Prepaid Card -> Save to Cart & Navigate to payment.html
      const selectBtn = event.target.closest('[data-select-card]');
      if (selectBtn) {
        const cardKey = selectBtn.getAttribute('data-select-card');
        const cardData = PREPAID_CARDS[cardKey];
        if (cardData) {
          addToCart(cardData);
          window.location.href = 'payment.html';
        }
        return;
      }

      // B. Study 10-Visit Interactive Stamp Card
      const study10Btn = event.target.closest('#student-stamp-card .stamp-slot[data-stamp-index]');
      if (study10Btn) {
        const idx = Number(study10Btn.getAttribute('data-stamp-index')) - 1;
        if (idx >= 0 && idx < 10) {
          study10Stamps[idx] = !study10Stamps[idx];
          safeSetStorage(STAMP10_STORAGE_KEY, JSON.stringify(study10Stamps));
          renderStudy10(true);
        }
        return;
      }

      // C. Study 10-Visit Reset Button
      const reset10 = event.target.closest('#stamp-reset-btn');
      if (reset10) {
        study10Stamps = Array(10).fill(false);
        safeSetStorage(STAMP10_STORAGE_KEY, JSON.stringify(study10Stamps));
        renderStudy10(false);
        showToast('تمت إعادة ضبط أختام بطاقة الـ 10 زيارات للتجربة!');
        return;
      }

      // D. Mini Interactive Stamp Previews on the other 3 Cards
      const miniSlot = event.target.closest('.stamp-slot[data-stamp-idx]');
      if (miniSlot) {
        const stamped = miniSlot.classList.toggle('is-stamped');
        miniSlot.setAttribute('aria-pressed', String(stamped));
      }
    });

    renderStudy10(false);
  }

  // --------------------------------------------------------------------------
  // 8. Checkout & Payment Page (payment.html) — SYP Only + Receipt Modal
  // --------------------------------------------------------------------------
  const checkoutForm = document.getElementById('checkoutForm');
  const deliveryAddressWrap = document.getElementById('deliveryAddressWrap');
  const receiptModal = document.getElementById('receiptModal');
  const receiptModalClose = document.getElementById('receiptModalClose');
  const receiptOrderId = document.getElementById('receiptOrderId');
  const receiptBody = document.getElementById('receiptBody');
  const receiptStampBanner = document.getElementById('receiptStampBanner');

  if (checkoutForm) {
    // Pre-fill registered user info if available
    const savedUser = getSavedUser();
    const nameInput = document.getElementById('customerName');
    const phoneInput = document.getElementById('customerPhone');
    if (savedUser) {
      if (nameInput && !nameInput.value) nameInput.value = savedUser.name || '';
      if (phoneInput && !phoneInput.value) phoneInput.value = savedUser.phone || '';
    }

    // Highlight selected radio cards
    const syncRadioCards = (groupName) => {
      document.querySelectorAll(`input[name="${groupName}"]`).forEach((radio) => {
        const card = radio.closest('.choice-card');
        if (card) card.classList.toggle('is-selected', radio.checked);
      });
    };

    document.querySelectorAll('input[name="fulfillment"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        syncRadioCards('fulfillment');
        if (deliveryAddressWrap) {
          deliveryAddressWrap.hidden = radio.value !== 'delivery';
        }
        renderAllCartViews();
      });
    });

    document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener('change', () => syncRadioCards('paymentMethod'));
    });

    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (cart.length === 0) {
        showToast('سلتك فارغة! أضف وجبة من المنيو أو اختر بطاقة زيارات أولاً.');
        return;
      }

      const custName = (nameInput?.value || '').trim() || 'ضيف هومي هون';
      const custPhone = (phoneInput?.value || '').trim() || 'غير محدد';
      const fulfillmentKey = getSelectedFulfillment();
      const fulfillmentLabels = {
        takeaway: 'استلام فوري من المحل (Takeaway — حي الحميدية)',
        dinein: 'أكل في الصالة (الطابق السفلي — البوفيه)',
        delivery: 'توصيل في حي الحميدية ومحيطها'
      };
      const addressVal = (document.getElementById('deliveryAddress')?.value || '').trim();
      const paymentVal = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'نقدي (Cash)';

      const { subtotal, hasStampCard } = getCartTotals();
      const fee = computeDeliveryFee();
      const grand = subtotal + fee;
      const orderNo = `HH-${Math.floor(1000 + Math.random() * 9000)}`;

      if (receiptOrderId) receiptOrderId.textContent = `رقم الطلب: #${orderNo}`;
      if (receiptBody) {
        const rows = cart
          .map(
            (c) =>
              `<div class="receipt-line"><span>${c.name} × <span class="ltr-num">${c.qty}</span></span><strong class="ltr-num">${formatSYP(c.syp * c.qty)}</strong></div>`
          )
          .join('');
        receiptBody.innerHTML = `
          <div class="receipt-meta">
            <div><strong>الاسم:</strong> ${custName}</div>
            <div><strong>الهاتف:</strong> <span class="ltr-num">${custPhone}</span></div>
            <div><strong>الاستلام:</strong> ${fulfillmentLabels[fulfillmentKey]}${fulfillmentKey === 'delivery' && addressVal ? ` — ${addressVal}` : ''}</div>
            <div><strong>طريقة الدفع:</strong> ${paymentVal}</div>
          </div>
          <div class="receipt-items">${rows}</div>
          <div class="receipt-totals">
            <div class="receipt-line"><span>المجموع الفرعي</span><span class="ltr-num">${formatSYP(subtotal)}</span></div>
            <div class="receipt-line"><span>التوصيل</span><span class="ltr-num">${fee === 0 ? 'مجاني (0 ل.س)' : formatSYP(fee)}</span></div>
            <div class="receipt-line receipt-line--grand"><span>الإجمالي النهائي</span><strong class="ltr-num">${formatSYP(grand)}</strong></div>
          </div>
        `;
      }

      if (receiptStampBanner) {
        receiptStampBanner.hidden = !hasStampCard;
      }

      if (receiptModal) {
        receiptModal.classList.add('is-open');
        receiptModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
      }

      clearCart();
    });

    const closeReceipt = () => {
      if (!receiptModal) return;
      receiptModal.classList.remove('is-open');
      receiptModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    };
    if (receiptModalClose) receiptModalClose.addEventListener('click', closeReceipt);
    if (receiptModal) {
      receiptModal.addEventListener('click', (e) => {
        if (e.target === receiptModal) closeReceipt();
      });
    }
  }

  // --------------------------------------------------------------------------
  // 9. Registration Page (register.html) — Digital "بطاقة هومي هون"
  // --------------------------------------------------------------------------
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    const regName = document.getElementById('regName');
    const regPhone = document.getElementById('regPhone');
    const regRole = document.getElementById('regRole');
    const regPreferredCard = document.getElementById('regPreferredCard');

    const memberNameDisplay = document.getElementById('memberNameDisplay');
    const memberRoleDisplay = document.getElementById('memberRoleDisplay');
    const memberCardPrefDisplay = document.getElementById('memberCardPrefDisplay');
    const memberIdDisplay = document.getElementById('memberIdDisplay');
    const memberStatusPill = document.getElementById('memberStatusPill');
    const welcomePostActions = document.getElementById('welcomePostActions');
    const welcomeGreetingMsg = document.getElementById('welcomeGreetingMsg');
    const logoutUserBtn = document.getElementById('logoutUserBtn');

    const renderMemberCard = (user, isRegistered) => {
      if (memberNameDisplay) memberNameDisplay.textContent = user?.name || 'اسمك سيظهر هنا';
      if (memberRoleDisplay) memberRoleDisplay.textContent = `${user?.role || 'طالب جامعي'} • حي الحميدية، حمص`;
      if (memberCardPrefDisplay) memberCardPrefDisplay.textContent = user?.preferredCard || 'بدون بطاقة حالياً';
      if (memberIdDisplay) memberIdDisplay.textContent = user?.memberId || 'HH-2026-0001';
      if (memberStatusPill) {
        memberStatusPill.textContent = isRegistered ? 'بطاقة فعّالة ✓' : 'معاينة البطاقة';
        memberStatusPill.classList.toggle('is-active', isRegistered);
      }
      if (welcomePostActions) welcomePostActions.hidden = !isRegistered;
      if (welcomeGreetingMsg && isRegistered && user?.name) {
        welcomeGreetingMsg.textContent = `أهلاً بك يا ${user.name} في هومي هون! تم حفظ بطاقتك الرقمية بنجاح.`;
      }
    };

    const existingUser = getSavedUser();
    if (existingUser) {
      if (regName) regName.value = existingUser.name || '';
      if (regPhone) regPhone.value = existingUser.phone || '';
      if (regRole && existingUser.role) regRole.value = existingUser.role;
      if (regPreferredCard && existingUser.preferredCard) regPreferredCard.value = existingUser.preferredCard;
      renderMemberCard(existingUser, true);
    }

    // Live preview while typing
    [regName, regRole, regPreferredCard].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => {
        renderMemberCard(
          {
            name: regName.value.trim(),
            role: regRole.value,
            preferredCard: regPreferredCard.value,
            memberId: existingUser?.memberId || 'HH-2026-0001'
          },
          Boolean(getSavedUser())
        );
      });
    });

    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (regName?.value || '').trim();
      const phone = (regPhone?.value || '').trim();
      if (!name) {
        showToast('يرجى إدخال الاسم الكامل لإصدار بطاقة هومي هون.');
        regName?.focus();
        return;
      }

      const memberId = existingUser?.memberId || `HH-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const userObj = {
        name,
        phone,
        role: regRole?.value || 'طالب جامعي',
        preferredCard: regPreferredCard?.value || 'بدون بطاقة حالياً',
        memberId
      };

      safeSetStorage(USER_STORAGE_KEY, JSON.stringify(userObj));
      syncUserGreeting();
      renderMemberCard(userObj, true);
      showToast(`أهلاً، ${name}! تم إصدار بطاقة هومي هون الرقمية بنجاح 🎉`);
    });

    if (logoutUserBtn) {
      logoutUserBtn.addEventListener('click', () => {
        safeSetStorage(USER_STORAGE_KEY, null);
        registerForm.reset();
        syncUserGreeting();
        renderMemberCard(null, false);
        showToast('تم تسجيل الخروج — يمكنك تعديل البيانات أو إنشاء بطاقة جديدة.');
      });
    }
  }

  // --------------------------------------------------------------------------
  // 10. Copy Arabic Address Button & Social Preview Links
  // --------------------------------------------------------------------------
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', async () => {
      const address =
        copyAddressBtn.getAttribute('data-copy-address') ||
        'حمص — حي الحميدية (بين شارع الحميدية الرئيسي وكنيسة أم الزنار) — موقع مقترح';

      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(address);
          copied = true;
        } catch (e) {
          copied = false;
        }
      }

      if (!copied) {
        const tempInput = document.createElement('textarea');
        tempInput.value = address;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand('copy');
        } catch (e) {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      showToast(copied ? 'تم نسخ العنوان بنجاح!' : `العنوان: ${address}`);
    });
  }

  document.querySelectorAll('[data-social]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const name = link.getAttribute('data-social');
      showToast(`${name} — تواصل معنا للطلب المسبق أو حجز بطاقات الزيارات في حي الحميدية، حمص.`);
    });
  });

  // --------------------------------------------------------------------------
  // 11. Dynamic Real Scannable QR Code Pointing to vote.html
  // --------------------------------------------------------------------------
  const qrImages = document.querySelectorAll('[data-vote-qr]');
  if (qrImages.length > 0) {
    const voteUrl = new URL('vote.html', window.location.href).href;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&color=1B2A4A&bgcolor=FFFFFF&data=${encodeURIComponent(voteUrl)}`;
    qrImages.forEach((img) => {
      const box = img.closest('.qr-code-box');
      img.addEventListener('load', () => {
        if (box) box.classList.add('has-live-qr');
      });
      img.addEventListener('error', () => {
        if (box) box.classList.remove('has-live-qr');
      });
      img.src = qrApiUrl;
    });
  }

  // --------------------------------------------------------------------------
  // 12. Tuesday Dish Voting (Shared State Across Pop-up Modal & vote.html)
  // --------------------------------------------------------------------------
  const voteModal = document.getElementById('voteModal');
  const voteModalClose = document.getElementById('voteModalClose');
  const voteDishesGrid = document.getElementById('voteDishesGrid');
  const confirmVoteBtn = document.getElementById('confirmVoteBtn');
  const resetVoteBtn = document.getElementById('resetVoteBtn');
  const voteModalStatus = document.getElementById('voteModalStatus');
  const confettiLayer = document.getElementById('confettiLayer');
  const floatingVoteBtn = document.getElementById('floatingVoteBtn');

  const pageVoteGrid = document.getElementById('pageVoteGrid');
  const pageConfirmVoteBtn = document.getElementById('pageConfirmVoteBtn');
  const pageResetVoteBtn = document.getElementById('pageResetVoteBtn');
  const pageVoteStatus = document.getElementById('pageVoteStatus');
  const pageVoteTotal = document.getElementById('pageVoteTotal');
  const pageConfettiLayer = document.getElementById('pageConfettiLayer');

  let selectedDishId = null;

  const getSavedVote = () => safeGetStorage(VOTE_STORAGE_KEY);
  const setSavedVote = (dishId) => safeSetStorage(VOTE_STORAGE_KEY, dishId || null);

  const launchConfetti = (targetLayer = confettiLayer) => {
    if (!targetLayer) return;
    targetLayer.innerHTML = '';
    const colors = ['#F4C430', '#D64045', '#1B2A4A', '#6FA8DC', '#6BBF8A'];
    for (let i = 0; i < 32; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 96 + 2}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = `${(Math.random() * 0.35).toFixed(2)}s`;
      targetLayer.appendChild(piece);
    }
    setTimeout(() => {
      if (targetLayer) targetLayer.innerHTML = '';
    }, 2000);
  };

  const computeVoteStats = (savedVote) => {
    const counts = VOTE_DISHES.map((d) => d.votes + (d.id === savedVote ? 6 : 0));
    const total = counts.reduce((sum, n) => sum + n, 0);
    const percents = counts.map((c) => Math.round((c / total) * 100));
    const diff = 100 - percents.reduce((a, b) => a + b, 0);
    percents[0] += diff;
    return { total, percents, maxPct: Math.max(...percents) };
  };

  const updateFloatingBadge = () => {
    const saved = getSavedVote();
    if (!floatingVoteBtn) return;
    if (saved) {
      floatingVoteBtn.innerHTML = `<span class="floating-vote-icon" aria-hidden="true">✅</span><span>تم تصويتك للثلاثاء • شاهد النتائج</span>`;
    } else {
      floatingVoteBtn.innerHTML = `<span class="floating-vote-icon" aria-hidden="true">🗳️</span><span>شو حابب ناكل الثلاثاء؟ صوّت الآن!</span>`;
    }
  };

  const renderVoteUI = ({ gridEl, statusEl, confirmBtnEl, resetBtnEl, totalEl = null, showPriceMeta = false, animateBars = false }) => {
    if (!gridEl) return;
    const savedVote = getSavedVote();
    const hasVoted = Boolean(savedVote);
    const { total, percents, maxPct } = computeVoteStats(savedVote);

    if (totalEl) totalEl.textContent = `${total} صوتاً حتى الآن`;

    gridEl.innerHTML = VOTE_DISHES.map((dish, idx) => {
      const isSelected = hasVoted ? dish.id === savedVote : dish.id === selectedDishId;
      const pct = percents[idx];
      const isWinner = hasVoted && pct === maxPct;
      const metaHtml = showPriceMeta ? `<span class="vote-dish-meta ltr-num">${formatSYP(dish.syp)}</span>` : '';

      return `
        <button
          type="button"
          class="vote-dish-card ${isSelected ? 'is-selected' : ''} ${isWinner ? 'is-winner' : ''}"
          data-vote-dish="${dish.id}"
          role="radio"
          aria-checked="${isSelected ? 'true' : 'false'}"
          ${hasVoted ? 'disabled' : ''}
        >
          <div class="vote-dish-top">
            <span class="vote-dish-label">
              <span class="vote-emoji" aria-hidden="true">${dish.emoji}</span>
              <span>
                <span>${dish.name}</span>
                ${metaHtml}
              </span>
            </span>
            ${
              hasVoted
                ? `<span class="vote-pct-badge ltr-num">${pct}%</span>`
                : `<span class="vote-radio" aria-hidden="true">${isSelected ? '✓' : ''}</span>`
            }
          </div>
          ${
            hasVoted
              ? `<div class="vote-progress"><div class="vote-progress-fill" data-target-width="${pct}%" style="width: ${animateBars ? '0%' : `${pct}%`};"></div></div>`
              : ''
          }
        </button>
      `;
    }).join('');

    if (hasVoted) {
      const chosen = VOTE_DISHES.find((d) => d.id === savedVote);
      if (statusEl) statusEl.textContent = `يسلمو! تم تسجيل صوتك لـ «${chosen ? chosen.name : ''}» بنجاح 🎉 بنشوفك الثلاثاء!`;
      if (confirmBtnEl) confirmBtnEl.hidden = true;
      if (resetBtnEl) resetBtnEl.hidden = false;

      if (animateBars) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            gridEl.querySelectorAll('.vote-progress-fill').forEach((bar) => {
              bar.style.width = bar.getAttribute('data-target-width');
            });
          });
        });
      }
    } else {
      if (statusEl) statusEl.textContent = '';
      if (confirmBtnEl) {
        confirmBtnEl.hidden = false;
        confirmBtnEl.disabled = !selectedDishId;
      }
      if (resetBtnEl) resetBtnEl.hidden = true;

      gridEl.querySelectorAll('[data-vote-dish]').forEach((card) => {
        card.addEventListener('click', () => {
          selectedDishId = card.getAttribute('data-vote-dish');
          renderAllVoteViews(false);
        });
      });
    }

    updateFloatingBadge();
  };

  const renderAllVoteViews = (animateBars = false) => {
    renderVoteUI({
      gridEl: voteDishesGrid,
      statusEl: voteModalStatus,
      confirmBtnEl: confirmVoteBtn,
      resetBtnEl: resetVoteBtn,
      showPriceMeta: false,
      animateBars
    });

    renderVoteUI({
      gridEl: pageVoteGrid,
      statusEl: pageVoteStatus,
      confirmBtnEl: pageConfirmVoteBtn,
      resetBtnEl: pageResetVoteBtn,
      totalEl: pageVoteTotal,
      showPriceMeta: true,
      animateBars
    });
  };

  const openVoteModal = () => {
    if (!voteModal) return;
    renderAllVoteViews(false);
    voteModal.classList.add('is-open');
    voteModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    try {
      sessionStorage.setItem(AUTO_MODAL_SEEN_KEY, '1');
    } catch (e) {
      // ignore
    }
  };

  const closeVoteModal = () => {
    if (!voteModal) return;
    voteModal.classList.remove('is-open');
    voteModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  document.querySelectorAll('[data-open-vote]').forEach((btn) => {
    btn.addEventListener('click', openVoteModal);
  });
  if (voteModalClose) voteModalClose.addEventListener('click', closeVoteModal);
  if (voteModal) {
    voteModal.addEventListener('click', (e) => {
      if (e.target === voteModal) closeVoteModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (voteModal && voteModal.classList.contains('is-open')) closeVoteModal();
      if (cartDrawer && cartDrawer.classList.contains('is-open')) closeCartDrawer();
    }
  });

  const handleConfirmVote = (layer) => {
    if (!selectedDishId) return;
    setSavedVote(selectedDishId);
    renderAllVoteViews(true);
    launchConfetti(layer);
    showToast('يسلمو! تم تسجيل صوتك بنجاح 🎉 بنشوفك الثلاثاء!');
  };

  const handleResetVote = () => {
    setSavedVote(null);
    selectedDishId = null;
    renderAllVoteViews(false);
    showToast('تمت إعادة التصويت بنجاح — يمكنك الاختيار مجدداً.');
  };

  if (confirmVoteBtn) confirmVoteBtn.addEventListener('click', () => handleConfirmVote(confettiLayer));
  if (resetVoteBtn) resetVoteBtn.addEventListener('click', handleResetVote);
  if (pageConfirmVoteBtn) pageConfirmVoteBtn.addEventListener('click', () => handleConfirmVote(pageConfettiLayer));
  if (pageResetVoteBtn) pageResetVoteBtn.addEventListener('click', handleResetVote);

  window.addEventListener('storage', (e) => {
    if (e.key === VOTE_STORAGE_KEY) renderAllVoteViews(false);
    if (e.key === CART_STORAGE_KEY) {
      cart = loadCart();
      renderAllCartViews();
    }
    if (e.key === USER_STORAGE_KEY) syncUserGreeting();
    if (e.key === FEEDBACK_STORAGE_KEY && typeof renderFeedbackList === 'function') {
      renderFeedbackList();
    }
  });

  // --------------------------------------------------------------------------
  // 13. Contact, Feedback & Recommendations Form (index.html#contact)
  // --------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const recentFeedbackList = document.getElementById('recentFeedbackList');
  const feedbackCountPill = document.getElementById('feedbackCountPill');
  const clearFeedbackBtn = document.getElementById('clearFeedbackBtn');
  const contactSuccessBanner = document.getElementById('contactSuccessBanner');

  const DEFAULT_FEEDBACK = [
    {
      id: 'seed-1',
      name: 'نور الحمصي',
      type: 'اقتراح طبخة جديدة',
      area: 'الطابق السفلي — البوفيه اليومي',
      rating: 5,
      message: 'يا ريت تضيفوا «مقلوبة باذنجان بالدجاج» لتصويت الثلاثاء القادم! الأكل بيتي ونظيف والأسعار ممتازة للطلاب.',
      dateLabel: 'منذ يومين',
      isUser: false
    },
    {
      id: 'seed-2',
      name: 'طارق العلي',
      type: 'تقييم وملاحظات',
      area: 'الطابق العلوي — Study Café',
      rating: 5,
      message: 'الهدوء والطاقة الشمسية 24/7 بالطابق العلوي خلّوني أخلص مشروعي بلا انقطاع. تذكرة الطالب فكرة رائعة!',
      dateLabel: 'منذ 4 أيام',
      isUser: false
    }
  ];

  const escapeHtml = (str) =>
    String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const loadUserFeedback = () => {
    const raw = safeGetStorage(FEEDBACK_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  };

  const saveUserFeedback = (items) => {
    safeSetStorage(FEEDBACK_STORAGE_KEY, JSON.stringify(items));
  };

  const renderFeedbackList = () => {
    if (!recentFeedbackList) return;
    const userItems = loadUserFeedback();
    const allItems = [...userItems, ...DEFAULT_FEEDBACK];

    if (feedbackCountPill) feedbackCountPill.textContent = String(allItems.length);
    if (clearFeedbackBtn) clearFeedbackBtn.hidden = userItems.length === 0;

    recentFeedbackList.innerHTML = allItems
      .map((item) => {
        const stars = item.rating > 0 ? '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating) : '';
        return `
          <article class="feedback-item ${item.isUser ? 'feedback-item--new' : ''}">
            <div class="feedback-item-top">
              <strong class="feedback-item-author">${escapeHtml(item.name || 'زائر هومي هون')}</strong>
              <span class="feedback-item-badges">
                <span class="feedback-type-tag">${escapeHtml(item.type)}</span>
                ${item.isUser ? '<span class="feedback-new-tag">جديد ✓</span>' : ''}
              </span>
            </div>
            ${stars ? `<div class="feedback-item-stars" aria-label="التقييم ${item.rating} من 5">${stars}</div>` : ''}
            <p class="feedback-item-msg">${escapeHtml(item.message)}</p>
            <div class="feedback-item-meta">
              <span>${escapeHtml(item.area)}</span>
              <span>${escapeHtml(item.dateLabel || 'الآن')}</span>
            </div>
          </article>
        `;
      })
      .join('');
  };

  if (contactForm) {
    const contactName = document.getElementById('contactName');
    const contactPhone = document.getElementById('contactPhone');
    const contactArea = document.getElementById('contactArea');
    const contactMessage = document.getElementById('contactMessage');
    const contactCharCount = document.getElementById('contactCharCount');
    const starContainer = document.getElementById('contactStarRating');
    const ratingLabel = document.getElementById('contactRatingLabel');
    const starBtns = starContainer ? Array.from(starContainer.querySelectorAll('.star-btn')) : [];

    let selectedRating = 0;
    const ratingTexts = {
      0: 'اختر تقييمك (اختياري)',
      1: '1 / 5 — يحتاج لتحسين',
      2: '2 / 5 — مقبول',
      3: '3 / 5 — جيد',
      4: '4 / 5 — جيد جداً',
      5: '5 / 5 — ممتاز!'
    };

    const syncStars = (hoverVal = 0) => {
      const displayVal = hoverVal || selectedRating;
      starBtns.forEach((btn) => {
        const val = Number(btn.getAttribute('data-rating'));
        btn.classList.toggle('is-active', val <= selectedRating);
        btn.classList.toggle('is-hovered', hoverVal > 0 && val <= hoverVal);
        btn.setAttribute('aria-pressed', String(val <= selectedRating));
      });
      if (ratingLabel) ratingLabel.textContent = ratingTexts[displayVal] || ratingTexts[0];
    };

    starBtns.forEach((btn) => {
      const val = Number(btn.getAttribute('data-rating'));
      btn.addEventListener('mouseenter', () => syncStars(val));
      btn.addEventListener('click', () => {
        selectedRating = selectedRating === val ? 0 : val;
        syncStars(0);
      });
    });
    if (starContainer) {
      starContainer.addEventListener('mouseleave', () => syncStars(0));
    }

    // Category pill visual sync
    const syncContactTypePills = () => {
      contactForm.querySelectorAll('input[name="contactType"]').forEach((radio) => {
        const pill = radio.closest('.contact-type-pill');
        if (pill) pill.classList.toggle('is-selected', radio.checked);
      });
    };
    contactForm.querySelectorAll('input[name="contactType"]').forEach((radio) => {
      radio.addEventListener('change', syncContactTypePills);
    });

    // Character counter
    if (contactMessage && contactCharCount) {
      const updateCharCount = () => {
        contactCharCount.textContent = `${contactMessage.value.length} / 500`;
      };
      contactMessage.addEventListener('input', updateCharCount);
      updateCharCount();
    }

    // Pre-fill from registered user if available
    const savedUser = getSavedUser();
    if (savedUser) {
      if (contactName && !contactName.value) contactName.value = savedUser.name || '';
      if (contactPhone && !contactPhone.value) contactPhone.value = savedUser.phone || '';
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = (contactMessage?.value || '').trim();
      if (!message) {
        showToast('يرجى كتابة رسالتك أو اقتراحك قبل الإرسال.');
        contactMessage?.focus();
        return;
      }

      const name = (contactName?.value || '').trim() || 'زائر هومي هون';
      const contact = (contactPhone?.value || '').trim();
      const type = contactForm.querySelector('input[name="contactType"]:checked')?.value || 'اقتراح وتوصية';
      const area = contactArea?.value || 'عام / هومي هون بالكامل';

      const newEntry = {
        id: `fb-${Date.now()}`,
        name,
        contact,
        type,
        area,
        rating: selectedRating,
        message,
        dateLabel: 'الآن',
        isUser: true
      };

      const existing = loadUserFeedback();
      existing.unshift(newEntry);
      saveUserFeedback(existing.slice(0, 20));
      renderFeedbackList();

      if (contactSuccessBanner) {
        contactSuccessBanner.textContent = `شكراً لك يا ${name}! تم استلام ${type} بنجاح وإضافته إلى قائمة المقترحات 🎉`;
        contactSuccessBanner.hidden = false;
      }

      if (contactMessage) {
        contactMessage.value = '';
        if (contactCharCount) contactCharCount.textContent = '0 / 500';
      }
      selectedRating = 0;
      syncStars(0);
      showToast('تم إرسال رسالتك واقتراحك بنجاح! شكراً لمشاركتك 💛');
    });

    if (clearFeedbackBtn) {
      clearFeedbackBtn.addEventListener('click', () => {
        safeSetStorage(FEEDBACK_STORAGE_KEY, null);
        renderFeedbackList();
        if (contactSuccessBanner) contactSuccessBanner.hidden = true;
        showToast('تم مسح مشاركاتك التجريبية.');
      });
    }

    renderFeedbackList();
  }

  renderAllCartViews();
  renderAllVoteViews(false);

  // Gentle auto-open once on Home page after 4s if not yet voted/dismissed
  let autoShown = false;
  try {
    autoShown = Boolean(sessionStorage.getItem(AUTO_MODAL_SEEN_KEY));
  } catch (e) {
    autoShown = false;
  }
  if (document.body.classList.contains('page-home') && voteModal && !getSavedVote() && !autoShown) {
    setTimeout(() => {
      if (!voteModal.classList.contains('is-open')) openVoteModal();
    }, 4000);
  }

  // Progressive Scroll Reveal
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.95) {
        el.classList.add('is-pending');
        observer.observe(el);
      } else {
        el.classList.add('is-visible');
      }
    });
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }
});
