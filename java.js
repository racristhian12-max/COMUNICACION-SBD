/* ============================================================
   java.js — Comunicación en Sistemas Distribuidos
   Motor de navegación SPA con transiciones de página
============================================================ */

/* ── State ─────────────────────────────────────────────── */
let currentPage = 'home';
let isTransitioning = false;

/* Page order (for direction detection) */
const PAGE_ORDER = ['home', 'intro', 'conceptos', 'modelos', 'tipos', 'osi', 'ventajas', 'serial', 'fallos', 'herramientas', 'examen'];

/* ── DOM references ─────────────────────────────────────── */
const navbar      = document.getElementById('navbar');
const progressBar = document.getElementById('progressBar');
const themeToggle = document.getElementById('themeToggle');
const menuBtn     = document.getElementById('menuBtn');
const navLinksEl  = document.getElementById('navLinks');
const html        = document.documentElement;

/* ── Navigate to a page ──────────────────────────────────
   direction: 'auto' | 'forward' | 'back'
─────────────────────────────────────────────────────────── */
function goToPage(targetPage, direction = 'auto') {
  if (targetPage === currentPage || isTransitioning) return;
  isTransitioning = true;

  /* Determine direction */
  if (direction === 'auto') {
    const curIdx = PAGE_ORDER.indexOf(currentPage);
    const newIdx = PAGE_ORDER.indexOf(targetPage);
    direction = newIdx >= curIdx ? 'forward' : 'back';
  }

  /* Progress bar start */
  startProgress();

  const oldEl = document.getElementById('page-' + currentPage);
  const newEl = document.getElementById('page-' + targetPage);

  if (!oldEl || !newEl) {
    isTransitioning = false;
    finishProgress();
    return;
  }

  /* Scroll top */
  window.scrollTo({ top: 0, behavior: 'auto' });

  /* Exit old page */
  oldEl.classList.remove('active');
  oldEl.classList.add(direction === 'forward' ? 'exit-up' : 'exit-down');

  /* Prepare new page (invisible, offset) */
  newEl.style.setProperty('--page-enter-y', direction === 'forward' ? '28px' : '-28px');

  /* Small tick to let exit start, then show new page */
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      newEl.classList.add('active');

      /* Animate children */
      animateChildren(newEl);

      /* After transition done */
      const duration = getComputedStyle(document.documentElement)
        .getPropertyValue('--page-transition')
        .trim() || '420ms';
      const ms = parseFloat(duration) + 20;

      setTimeout(() => {
        oldEl.classList.remove('exit-up', 'exit-down');
        currentPage = targetPage;
        isTransitioning = false;
        finishProgress();
        updateNavActive(targetPage);
        updateFooter(targetPage);
      }, ms);
    });
  });

  /* Update nav immediately */
  updateNavActive(targetPage);
  navLinksEl.classList.remove('open');
}

/* ── Animate .anim-child elements inside a page ─────────── */
function animateChildren(pageEl) {
  const children = pageEl.querySelectorAll('.anim-child');
  /* Reset first */
  children.forEach(el => {
    el.classList.remove('show');
  });
  /* Then show with delay from CSS variable --d */
  requestAnimationFrame(() => {
    children.forEach(el => {
      el.classList.add('show');
    });
  });

  /* Animate table rows if any */
  pageEl.querySelectorAll('.table-wrap').forEach(tw => {
    animateTableRows(tw);
  });
}

/* ── Animate table rows ─────────────────────────────────── */
function animateTableRows(tableWrap) {
  const rows = tableWrap.querySelectorAll('tbody tr');
  rows.forEach((row, i) => {
    row.style.opacity = '0';
    row.style.transform = 'translateX(-10px)';
    row.style.transition = `opacity 0.38s ease ${0.08 + i * 0.07}s, transform 0.38s ease ${0.08 + i * 0.07}s`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        row.style.opacity = '1';
        row.style.transform = 'translateX(0)';
      });
    });
  });
}

/* ── Progress bar ───────────────────────────────────────── */
function startProgress() {
  progressBar.style.width = '0%';
  progressBar.classList.add('running');
  let w = 0;
  const iv = setInterval(() => {
    w += Math.random() * 18;
    if (w > 85) { clearInterval(iv); }
    progressBar.style.width = Math.min(w, 85) + '%';
  }, 40);
  progressBar._iv = iv;
}

function finishProgress() {
  clearInterval(progressBar._iv);
  progressBar.style.width = '100%';
  setTimeout(() => {
    progressBar.classList.remove('running');
    progressBar.style.width = '0%';
  }, 350);
}

/* ── Update active nav link ─────────────────────────────── */
function updateNavActive(page) {
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === page);
  });
}

/* ── Show/hide footer only on home or last page ────────── */
function updateFooter(page) {
  const footer = document.getElementById('siteFooter');
  if (!footer) return;
  footer.style.display = (page === 'home' || page === 'examen') ? '' : 'none';
}

/* ── Wire up all [data-page] elements ───────────────────── */
function bindNavigation() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-page]');
    if (!btn) return;
    e.preventDefault();
    const target = btn.dataset.page;
    if (target) goToPage(target);
  });
}

/* ── Navbar scroll effect ───────────────────────────────── */
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

/* ── Theme toggle ───────────────────────────────────────── */
let isDark = true;
themeToggle.addEventListener('click', () => {
  isDark = !isDark;
  html.setAttribute('data-theme', isDark ? 'dark' : 'light');
  themeToggle.textContent = isDark ? '🌙' : '☀️';
});

/* ── Mobile menu ────────────────────────────────────────── */
menuBtn.addEventListener('click', () => {
  navLinksEl.classList.toggle('open');
});

/* ── Pill ripple effect ──────────────────────────────────── */
document.addEventListener('click', e => {
  const pill = e.target.closest('.pill');
  if (!pill) return;
  const ripple = document.createElement('span');
  const rect = pill.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.cssText = `
    position:absolute; border-radius:50%;
    width:${size}px; height:${size}px;
    left:${e.clientX - rect.left - size / 2}px;
    top:${e.clientY - rect.top - size / 2}px;
    background:rgba(79,142,247,0.22);
    transform:scale(0); animation:rippleAnim 0.5s ease-out forwards;
    pointer-events:none; z-index:0;
  `;
  pill.style.position = 'relative';
  pill.style.overflow = 'hidden';
  pill.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

/* ── Keyboard navigation ────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    const curIdx = PAGE_ORDER.indexOf(currentPage);
    if (curIdx < PAGE_ORDER.length - 1) goToPage(PAGE_ORDER[curIdx + 1], 'forward');
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    const curIdx = PAGE_ORDER.indexOf(currentPage);
    if (curIdx > 0) goToPage(PAGE_ORDER[curIdx - 1], 'back');
  }
});

/* ── Init ───────────────────────────────────────────────── */
function init() {
  bindNavigation();

  /* Show home page immediately */
  const homePage = document.getElementById('page-home');
  if (homePage) {
    homePage.classList.add('active');
    animateChildren(homePage);
  }

  /* Hide footer on load (only show on home/examen) */
  updateFooter('home');

  /* Set active nav */
  updateNavActive('home');

  console.log('%c SisDist SPA 🌐 listo ', 'background:#4f8ef7;color:#fff;border-radius:6px;padding:2px 8px;font-weight:700;');
  console.log('Navega con ← → o usa el menú. Página actual: home');
}

document.addEventListener('DOMContentLoaded', init);
