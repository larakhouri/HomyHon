/* ==========================================================================
   Homey Hon (هومي هون) — Interactive Presentation Controls
   Pure vanilla JS: menu filter tabs, floor comparison toggle, Thursday vote
   visual preview, scroll-reveal animations, sticky navbar & mobile menu.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Navbar Elevation & Active Link Highlighting
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    if (window.scrollY > 24) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }

    let currentId = '';
    const scrollPos = window.scrollY + 140;
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute('href').replace('#', '');
      link.classList.toggle('is-active', target === currentId);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Menu Toggle
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Dual-Floor Comparison / Focus Switcher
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
        floorCards.forEach((card) => card.classList.remove('is-hidden'));
      } else {
        floorsGrid.classList.add('is-single');
        floorCards.forEach((card) => {
          const type = card.getAttribute('data-floor-card');
          card.classList.toggle('is-hidden', type !== view);
        });
      }
    });
  });

  // 3. Economic Menu Filter Tabs
  const menuTabs = document.querySelectorAll('[data-menu-filter]');
  const menuTiers = document.querySelectorAll('[data-tier]');

  menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.getAttribute('data-menu-filter');

      menuTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      menuTiers.forEach((tier) => {
        const tierKey = tier.getAttribute('data-tier');
        const show = filter === 'all' || filter === tierKey;
        tier.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 4. Interactive Visual Preview: Thursday Dish Vote ("طبخة الخميس")
  const voteContainer = document.getElementById('thursdayVote');
  const voteFeedback = document.getElementById('voteFeedback');

  if (voteContainer && voteFeedback) {
    const options = Array.from(voteContainer.querySelectorAll('.vote-option'));

    options.forEach((option) => {
      option.addEventListener('click', () => {
        const chosenDish = option.getAttribute('data-dish');

        // Recompute visual preview percentages with a gentle boost for the chosen dish
        const weights = options.map((opt) => {
          const base = Number(opt.getAttribute('data-base')) || 20;
          return opt === option ? base + 8 : base;
        });
        const total = weights.reduce((a, b) => a + b, 0);
        const percents = weights.map((w) => Math.round((w / total) * 100));
        // Ensure total sums to 100%
        const diff = 100 - percents.reduce((a, b) => a + b, 0);
        percents[0] += diff;

        const maxPercent = Math.max(...percents);

        options.forEach((opt, idx) => {
          const pct = percents[idx];
          opt.classList.toggle('is-selected', opt === option);
          opt.classList.toggle('is-leading', pct === maxPercent);
          const pctEl = opt.querySelector('.vote-percent');
          const barEl = opt.querySelector('.vote-bar-fill');
          if (pctEl) pctEl.textContent = `${pct}%`;
          if (barEl) barEl.style.width = `${pct}%`;
        });

        voteFeedback.textContent = `تم تسجيل اختيارك التجريبي لطبق «${chosenDish}» — يُغلق التصويت الفعلي كل أربعاء الساعة 8 مساءً.`;
      });
    });
  }

  // 5. Showcase Toast for Package & Social Preview Buttons
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3800);
  };

  document.querySelectorAll('[data-package-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('data-package-preview');
      showToast(`للاشتراك في ${label}، تفضّل بزيارة استقبال هومي هون في حمص أو امسح كود QR في أسفل الصفحة.`);
    });
  });

  document.querySelectorAll('[data-social]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const name = link.getAttribute('data-social');
      showToast(`صفحة ${name} الرسمية — قريباً عند الافتتاح في حمص.`);
    });
  });

  // 6. Subtle Scroll-Reveal Entrance Animations (only for below-the-fold items)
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
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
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
