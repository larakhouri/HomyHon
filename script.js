/* ==========================================================================
   Homey Hon (هومي هون) — Interactive Presentation Script
   - Configurable Exchange Rate (USD -> SYP)
   - Daily Rotating Menu Tabs (Saturday to Friday + Daily Add-ons)
   - Floor Switcher (Rectangle 01)
   - Interactive Fun Voting Pop-up Modal with Live Bars, Confetti & localStorage
   ========================================================================== */

const EXCHANGE_RATE = 15000;
const VOTE_STORAGE_KEY = 'homeyhon_thursday_vote_v1';
const AUTO_MODAL_SEEN_KEY = 'homeyhon_vote_auto_shown_v1';

const formatUSD = (usd) => `$${Number(usd).toFixed(2)}`;
const formatSYP = (usd) => `${Math.round(usd * EXCHANGE_RATE).toLocaleString('en-US')} ل.س`;

/* Daily Rotating Menu Data (7 Days from the 19-Dish Economic Menu) */
const DAILY_MENU = {
  sun: {
    label: 'الأحد',
    subtitle: 'أطباق الأحد الساخنة — سكب مباشر بعلب كرتون فندقي',
    dishes: [
      { name: 'برغل ببندورة', usd: 1.00, tier: 'طبق التوفير', tierClass: 'eco' },
      { name: 'بطاطا بالصينية', usd: 1.25, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { name: 'رز ببازيلا مع دجاج مسحّب', usd: 1.60, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  mon: {
    label: 'الاثنين',
    subtitle: 'أطباق الاثنين الطازجة — بداية أسبوع مشبعة واقتصادية',
    dishes: [
      { name: 'بطاطا مهروسة وخبز مقمّر', usd: 0.75, tier: 'طبق التوفير', tierClass: 'eco' },
      { name: 'فاصوليا حب يخنة مع رز', usd: 1.15, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { name: 'رز وفروج', usd: 1.75, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  tue: {
    label: 'الثلاثاء',
    subtitle: 'أطباق الثلاثاء البيتية — طبخات سورية دافئة ومغذّية',
    dishes: [
      { name: 'شوربة عدس', usd: 0.75, tier: 'طبق التوفير', tierClass: 'eco' },
      { name: 'سبانخ ورز', usd: 1.35, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { name: 'ملوخية ورز بالدجاج', usd: 1.65, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  wed: {
    label: 'الأربعاء',
    subtitle: 'أطباق الأربعاء المتنوعة — توازن مثالي لمنتصف الأسبوع',
    dishes: [
      { name: 'فاصوليا خضرا بزيت', usd: 1.00, tier: 'طبق التوفير', tierClass: 'eco' },
      { name: 'سلطة تونة مشبعة', usd: 1.35, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { name: 'رز بفول ودجاج مسحّب', usd: 1.50, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  thu: {
    label: 'الثلاثاء (يوم التصويت ⭐)',
    subtitle: 'طبخة يختارها زبائن ومشتركو هومي هون بالتصويت الأسبوعي',
    isThursday: true,
    dishes: [
      {
        name: 'طبق نباتي فائز بالتصويت',
        usdRange: [0.85, 1.00],
        tier: 'طبق التوفير • تصويت',
        tierClass: 'eco'
      },
      {
        name: 'شاكرية بالدجاج مع رز',
        usd: 1.75,
        tier: '★ طبق التصويت المميّز',
        tierClass: 'vote',
        featured: true
      }
    ]
  },
  fri: {
    label: 'الجمعة',
    subtitle: 'أطباق الجمعة الهادئة — خيارات خفيفة ووجبة غداء كاملة',
    dishes: [
      { name: 'خيار بلبن صحن كبير', usd: 0.75, tier: 'طبق التوفير', tierClass: 'eco' },
      { name: 'مسبحة', usd: 1.25, tier: 'الفئة الوسطى', tierClass: 'mid' },
      { name: 'رز وفروج', usd: 1.75, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  },
  sat: {
    label: 'السبت',
    subtitle: 'أطباق السبت الاقتصادية — طاقة مثالية لعطلة الدراسة والعمل',
    dishes: [
      { name: 'مجدرة برغل', usd: 0.85, tier: 'طبق التوفير', tierClass: 'eco' },
      { name: 'سلطة فول مدمس', usd: 1.00, tier: 'طبق التوفير', tierClass: 'eco' },
      { name: 'برغل بحمص ودبوس فروج', usd: 1.50, tier: 'بروتين ووجبة كاملة', tierClass: 'pro' }
    ]
  }
};

/* Fixed Daily Side Add-ons */
const DAILY_ADDONS = [
  { name: 'خبز إضافي / مقمّر', usd: 0.15 },
  { name: 'مخلل وزيتون', usd: 0.20 },
  { name: 'لبن / عيران', usd: 0.25 },
  { name: 'سلطة جانبية', usd: 0.30 },
  { name: 'خيار بلبن جانبي', usd: 0.35 },
  { name: 'حصة دجاج إضافية', usd: 0.65 }
];

/* Thursday Voting Dishes (Mock Baseline Votes + Prices) */
const VOTE_DISHES = [
  { id: 'shakriyeh', name: 'شاكرية بالدجاج مع رز', emoji: '🍗', votes: 46, usd: 1.75 },
  { id: 'kabsa', name: 'كبسة دجاج', emoji: '🍛', votes: 29, usd: 1.75 },
  { id: 'mulukhiyah', name: 'ملوخية ورز بالدجاج', emoji: '🌿', votes: 22, usd: 1.65 },
  { id: 'fasolia', name: 'فاصولياء حب ورز', emoji: '🍲', votes: 14, usd: 1.15 }
];

document.addEventListener('DOMContentLoaded', () => {
  // 1. Update Exchange Rate Label & Package SYP Equivalents from EXCHANGE_RATE
  const rateLabel = document.getElementById('exchangeRateLabel');
  if (rateLabel) {
    rateLabel.textContent = `1$ ≈ ${EXCHANGE_RATE.toLocaleString('en-US')} ل.س`;
  }

  document.querySelectorAll('[data-syp-usd]').forEach((el) => {
    const usd = Number(el.getAttribute('data-syp-usd'));
    if (!Number.isNaN(usd)) {
      el.textContent = `≈ ${formatSYP(usd)}`;
    }
  });

  // 2. Toast Helper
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

  // 3. Sticky Navbar & Mobile Menu
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  const trackedSections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    if (navbar) {
      navbar.classList.toggle('is-scrolled', window.scrollY > 20);
    }
    let currentId = '';
    const scrollPos = window.scrollY + 150;
    trackedSections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.getAttribute('id');
      }
    });
    navLinks.forEach((link) => {
      const target = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('is-active', target === currentId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    mobileMenu.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Rectangle 01 — Dual-Floor Toggle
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

      if (view === 'both') {
        floorsGrid.classList.remove('is-single');
        floorCards.forEach((c) => c.classList.remove('is-hidden'));
      } else {
        floorsGrid.classList.add('is-single');
        floorCards.forEach((c) => {
          c.classList.toggle('is-hidden', c.getAttribute('data-floor-card') !== view);
        });
      }
    });
  });

  // 5. Rectangle 03 — Dual-Floor Menu Switcher & Daily Rotating Menu + Add-ons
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
        const panelKey = panel.getAttribute('data-menu-panel');
        panel.classList.toggle('is-hidden', mode !== 'all' && panelKey !== mode);
      });
    });
  });

  const dayTabs = document.querySelectorAll('#dayTabs [data-day]');
  const dayBoard = document.getElementById('dayBoard');
  const addonsGrid = document.getElementById('addonsGrid');

  if (addonsGrid) {
    addonsGrid.innerHTML = DAILY_ADDONS.map(
      (item) => `
        <div class="addon-chip">
          <span class="addon-name">${item.name}</span>
          <div class="addon-prices">
            <span class="addon-usd ltr-num">${formatUSD(item.usd)}</span>
            <span class="addon-syp">${formatSYP(item.usd)}</span>
          </div>
        </div>
      `
    ).join('');
  }

  const renderDayMenu = (dayKey) => {
    const data = DAILY_MENU[dayKey] || DAILY_MENU.sun;
    if (!dayBoard) return;

    const dishesMarkup = data.dishes
      .map((dish) => {
        const usdText = dish.usdRange
          ? `${formatUSD(dish.usdRange[0])}–${formatUSD(dish.usdRange[1])}`
          : formatUSD(dish.usd);
        const sypText = dish.usdRange
          ? `${Math.round(dish.usdRange[0] * EXCHANGE_RATE).toLocaleString('en-US')} – ${formatSYP(dish.usdRange[1])}`
          : formatSYP(dish.usd);

        return `
          <article class="dish-card ${dish.featured ? 'dish-card--vote' : ''}">
            <div>
              <span class="dish-tier-pill dish-tier-pill--${dish.tierClass}">${dish.tier}</span>
              <h4 class="dish-name">${dish.name}</h4>
            </div>
            <div class="dish-prices">
              <span class="price-usd ltr-num">${usdText}</span>
              <span class="price-syp">${sypText}</span>
            </div>
          </article>
        `;
      })
      .join('');

    const thursdayCta = data.isThursday
      ? `
        <div class="thursday-cta-bar">
          <p><strong>شارك باختيار طبخة الثلاثاء القادم!</strong> صوتك بيحدد شو رح نطبخ الأسبوع الجاي.</p>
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
          <h3 class="day-board-title">منيو يوم ${data.label}</h3>
          <p class="day-board-sub">${data.subtitle}</p>
        </div>
      </div>
      <div class="day-dishes-grid ${data.dishes.length === 2 ? 'is-two' : ''}">
        ${dishesMarkup}
      </div>
      ${thursdayCta}
    `;

    // Re-bind modal trigger inside Thursday tab
    dayBoard.querySelectorAll('[data-open-vote]').forEach((btn) => {
      btn.addEventListener('click', () => openVoteModal());
    });
  };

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

  // Initial day render (Sunday by default to showcase full 3-tier spread clearly)
  renderDayMenu('sun');

  // 6. Package Booking & Social Preview Toast Handlers
  document.querySelectorAll('[data-book-pkg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pkg = btn.getAttribute('data-book-pkg');
      const note = btn.getAttribute('data-book-note');
      try {
        localStorage.setItem('homeyhon_selected_package_v1', pkg);
      } catch {
        // ignore storage errors
      }
      const message = note
        ? `تم اختيار ${pkg} — ${note}`
        : `لحجز ${pkg}: تفضّل عند الكاشير في حي الحميدية أو أرسل لنا رسالة واتساب لاستلام بطاقة Homey Pass فوراً.`;
      showToast(message);
    });
  });

  // 6a. Rebuilt 7-Visit Student Stamp Card (Single Delegated Click Listener — PC & Mobile)
  const stampCardEl = document.getElementById('student-stamp-card');
  if (stampCardEl) {
    const STAMP_STORAGE_KEY = 'homeyhon_student_stamps_v3';
    const rewardSlotEl = document.getElementById('stamp-reward-slot');
    const rewardSubEl = document.getElementById('stamp-reward-sub');
    const statusTextEl = document.getElementById('stamp-status-text');
    const confettiEl = document.getElementById('stampConfettiLayer');

    let stamps = [false, false, false, false, false, false, false];
    let wasCompleted = false;

    try {
      const saved = localStorage.getItem(STAMP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 7) {
          stamps = parsed.map(Boolean);
        }
      }
    } catch (e) {
      // Safe fallback when localStorage is unavailable
    }

    const saveStamps = () => {
      try {
        localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify(stamps));
      } catch (e) {
        // Ignore storage errors in restricted browsers
      }
    };

    const launchStampConfetti = () => {
      if (!confettiEl) return;
      confettiEl.innerHTML = '';
      const colors = ['#F4C430', '#D64045', '#1B2A4A', '#6FA8DC', '#6BBF8A'];
      for (let i = 0; i < 32; i += 1) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 94 + 3}%`;
        piece.style.backgroundColor = colors[i % colors.length];
        piece.style.animationDelay = `${(Math.random() * 0.3).toFixed(2)}s`;
        confettiEl.appendChild(piece);
      }
      setTimeout(() => {
        if (confettiEl) confettiEl.innerHTML = '';
      }, 2000);
    };

    const renderStamps = (fromUserClick = false) => {
      const buttons = stampCardEl.querySelectorAll('.stamp-slot[data-stamp-index]');
      buttons.forEach((btn) => {
        const idx = Number(btn.getAttribute('data-stamp-index')) - 1;
        const active = Boolean(stamps[idx]);
        btn.classList.toggle('is-stamped', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      const stampedCount = stamps.filter(Boolean).length;
      const remaining = 7 - stampedCount;
      const isComplete = remaining === 0;

      if (isComplete) {
        const winMessage = '🎉 مبروك! أكملت 7 أختام — ربحت وجبة مجانية من البوفيه! قدّم البطاقة للكاشير للاستبدال.';
        if (statusTextEl) {
          statusTextEl.textContent = winMessage;
          statusTextEl.classList.add('is-complete');
        }
        if (rewardSlotEl) rewardSlotEl.classList.add('is-unlocked');
        if (rewardSubEl) rewardSubEl.textContent = '🎉 مفتوحة! قدّمها للكاشير';

        if (fromUserClick && !wasCompleted) {
          launchStampConfetti();
          showToast(winMessage);
        }
      } else {
        const visitsLabel = remaining === 1 ? 'زيارة واحدة' : remaining === 2 ? 'زيارتان' : `${remaining} زيارات`;
        if (statusTextEl) {
          statusTextEl.textContent = `متبقي ${visitsLabel} على الوجبة المجانية`;
          statusTextEl.classList.remove('is-complete');
        }
        if (rewardSlotEl) rewardSlotEl.classList.remove('is-unlocked');
        if (rewardSubEl) rewardSubEl.textContent = remaining === 7 ? 'أكمل 7 أختام' : `متبقي ${visitsLabel}`;
      }

      wasCompleted = isComplete;
    };

    // Single delegated click listener (works natively on desktop mouse & mobile touch)
    stampCardEl.addEventListener('click', (event) => {
      const slotBtn = event.target.closest('.stamp-slot[data-stamp-index]');
      if (slotBtn && stampCardEl.contains(slotBtn)) {
        const idx = Number(slotBtn.getAttribute('data-stamp-index')) - 1;
        if (idx >= 0 && idx < 7) {
          stamps[idx] = !stamps[idx];
          saveStamps();
          renderStamps(true);
        }
        return;
      }

      const resetBtn = event.target.closest('#stamp-reset-btn');
      if (resetBtn && stampCardEl.contains(resetBtn)) {
        stamps = [false, false, false, false, false, false, false];
        saveStamps();
        renderStamps(false);
        showToast('تمت إعادة تجربة الأختام — اضغط على الدوائر من 1 إلى 7!');
      }
    });

    renderStamps(false);
  }

  document.querySelectorAll('[data-social]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const name = link.getAttribute('data-social');
      showToast(`${name} — تواصل معنا للطلب المسبق أو حجز باقتك في حي الحميدية، حمص.`);
    });
  });

  // 6b. Copy Arabic Address Button (Location Section)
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
        } catch {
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
        } catch {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      showToast(copied ? 'تم نسخ العنوان بنجاح!' : `العنوان: ${address}`);
    });
  }

  // 6c. Dynamic Real Scannable QR Code pointing to vote.html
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

  // 7. Interactive Thursday Voting (Shared State across Pop-up Modal & Dedicated vote.html)
  const voteModal = document.getElementById('voteModal');
  const voteModalClose = document.getElementById('voteModalClose');
  const voteDishesGrid = document.getElementById('voteDishesGrid');
  const confirmVoteBtn = document.getElementById('confirmVoteBtn');
  const resetVoteBtn = document.getElementById('resetVoteBtn');
  const voteModalStatus = document.getElementById('voteModalStatus');
  const confettiLayer = document.getElementById('confettiLayer');
  const floatingVoteBtn = document.getElementById('floatingVoteBtn');

  // Dedicated vote.html elements
  const pageVoteGrid = document.getElementById('pageVoteGrid');
  const pageConfirmVoteBtn = document.getElementById('pageConfirmVoteBtn');
  const pageResetVoteBtn = document.getElementById('pageResetVoteBtn');
  const pageVoteStatus = document.getElementById('pageVoteStatus');
  const pageVoteTotal = document.getElementById('pageVoteTotal');
  const pageConfettiLayer = document.getElementById('pageConfettiLayer');

  let selectedDishId = null;

  const getSavedVote = () => {
    try {
      return localStorage.getItem(VOTE_STORAGE_KEY);
    } catch {
      return null;
    }
  };

  const setSavedVote = (dishId) => {
    try {
      if (dishId) {
        localStorage.setItem(VOTE_STORAGE_KEY, dishId);
      } else {
        localStorage.removeItem(VOTE_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors in private browsing
    }
  };

  const launchConfetti = (targetLayer = confettiLayer) => {
    if (!targetLayer) return;
    targetLayer.innerHTML = '';
    const colors = ['#F4C430', '#D64045', '#1B2A4A', '#6FA8DC', '#6BBF8A'];
    for (let i = 0; i < 34; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 96 + 2}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = `${(Math.random() * 0.35).toFixed(2)}s`;
      piece.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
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
      floatingVoteBtn.innerHTML = `<span class="floating-vote-icon" aria-hidden="true">✅</span><span>تم تصويتك للثلاثاء شاهد النتائج</span>`;
    } else {
      floatingVoteBtn.innerHTML = `<span class="floating-vote-icon" aria-hidden="true">🗳️</span><span>شو حابب ناكل الثلاثاء؟ صوّت الآن!</span>`;
    }
  };

  const renderVoteUI = ({
    gridEl,
    statusEl,
    confirmBtnEl,
    resetBtnEl,
    totalEl = null,
    showPriceMeta = false,
    animateBars = false
  }) => {
    if (!gridEl) return;
    const savedVote = getSavedVote();
    const hasVoted = Boolean(savedVote);
    const { total, percents, maxPct } = computeVoteStats(savedVote);

    if (totalEl) {
      totalEl.textContent = `${total} صوتاً حتى الآن`;
    }

    gridEl.innerHTML = VOTE_DISHES.map((dish, idx) => {
      const isSelected = hasVoted ? dish.id === savedVote : dish.id === selectedDishId;
      const pct = percents[idx];
      const isWinner = hasVoted && pct === maxPct;
      const metaHtml = showPriceMeta && dish.usd
        ? `<span class="vote-dish-meta"><span class="ltr-num">${formatUSD(dish.usd)}</span> • ${formatSYP(dish.usd)}</span>`
        : '';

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
            ${hasVoted
          ? `<span class="vote-pct-badge ltr-num">${pct}%</span>`
          : `<span class="vote-radio" aria-hidden="true">${isSelected ? '✓' : ''}</span>`
        }
          </div>
          ${hasVoted
          ? `<div class="vote-progress"><div class="vote-progress-fill" data-target-width="${pct}%" style="width: ${animateBars ? '0%' : `${pct}%`};"></div></div>`
          : ''
        }
        </button>
      `;
    }).join('');

    if (hasVoted) {
      const chosen = VOTE_DISHES.find((d) => d.id === savedVote);
      if (statusEl) {
        statusEl.textContent = `يسلمو! تم تسجيل صوتك لـ «${chosen ? chosen.name : ''}» بنجاح 🎉 بنشوفك الثلاثاء!`;
      }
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
    } catch {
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

  if (voteModalClose) {
    voteModalClose.addEventListener('click', closeVoteModal);
  }

  if (voteModal) {
    voteModal.addEventListener('click', (e) => {
      if (e.target === voteModal) closeVoteModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && voteModal && voteModal.classList.contains('is-open')) {
      closeVoteModal();
    }
  });

  const handleConfirmVote = (confettiTarget) => {
    if (!selectedDishId) return;
    setSavedVote(selectedDishId);
    renderAllVoteViews(true);
    launchConfetti(confettiTarget);
    showToast('يسلمو! تم تسجيل صوتك بنجاح 🎉 بنشوفك الثلاثاء!');
  };

  const handleResetVote = () => {
    setSavedVote(null);
    selectedDishId = null;
    renderAllVoteViews(false);
    showToast('تمت إعادة التصويت بنجاح — يمكنك الاختيار مجدداً.');
  };

  if (confirmVoteBtn) {
    confirmVoteBtn.addEventListener('click', () => handleConfirmVote(confettiLayer));
  }
  if (resetVoteBtn) {
    resetVoteBtn.addEventListener('click', handleResetVote);
  }

  if (pageConfirmVoteBtn) {
    pageConfirmVoteBtn.addEventListener('click', () => handleConfirmVote(pageConfettiLayer));
  }
  if (pageResetVoteBtn) {
    pageResetVoteBtn.addEventListener('click', handleResetVote);
  }

  // Keep open tabs synced automatically when vote changes in localStorage
  window.addEventListener('storage', (e) => {
    if (e.key === VOTE_STORAGE_KEY) {
      renderAllVoteViews(false);
    }
  });

  // Initial render for dedicated vote.html & floating badge
  renderAllVoteViews(false);

  // Gentle one-time auto-open 4 seconds after page load (only on pages with modal, never on vote.html)
  let autoAlreadyShown = false;
  try {
    autoAlreadyShown = Boolean(sessionStorage.getItem(AUTO_MODAL_SEEN_KEY));
  } catch {
    autoAlreadyShown = false;
  }

  if (voteModal && !document.body.classList.contains('page-vote') && !getSavedVote() && !autoAlreadyShown) {
    setTimeout(() => {
      if (!voteModal.classList.contains('is-open')) {
        openVoteModal();
      }
    }, 4000);
  }

  // 8. Progressive Scroll Reveal (visible by default for anything already in view)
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
