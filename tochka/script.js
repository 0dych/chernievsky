// Scroll progress bar + active nav highlight
const progressBar = document.querySelector('.scroll-progress');
const navLinks = document.querySelectorAll('.site-nav a, .mobile-dock a');
const sections = document.querySelectorAll('section[id]');

function updateScroll() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;
  if (progressBar) progressBar.style.transform = `scaleX(${pct})`;

  let current = '';
  sections.forEach((sec) => {
    const top = sec.offsetTop - 160;
    if (scrollTop >= top) current = sec.id;
  });
  navLinks.forEach((a) => {
    a.classList.toggle('is-active', a.getAttribute('href') === `#${current}`);
  });
}

window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

// Spotlight card radial glow tracking (fine pointer / desktop only)
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

// Interactive Live Screenshots Switcher (Desktop v2.4.2 + Android v2.4.1)
const SHOTS = [
  {
    src: 'screenshots/shot-editor.png',
    title: 'Світлий CAD-редактор v2.4.2 — схеми, потоки та штамп',
    desc: 'Оновлений інженерний інтерфейс із хованням бічних панелей, авторозмірами стін у метрах, площами зон у м², розумним аудитом НАССР, авто-легендою та штампом підприємства на 4 підписи.',
    isMobile: false,
  },
  {
    src: 'screenshots/shot-crm.png',
    title: 'Вбудована Міні-CRM — База об’єктів та клієнтів',
    desc: 'Єдиний локальний реєстр клієнтів: пошук, категорії (Виробництво, Склад, HoReCa, Рітейл), контроль прострочених і найближчих візитів, повний бекап .tochka-backup та експорт в Excel.',
    isMobile: false,
  },
  {
    src: 'screenshots/shot-quote.png',
    title: 'Калькулятор кошторису та Комерційної пропозиції (КП PDF)',
    desc: 'Автоматично підраховує всі розставлені на схемі пастки, контейнери та УФ-лампи, множить на ваші тарифи монтажу й щомісячного обслуговування та формує фірмовий PDF із КП в 1 клік.',
    isMobile: false,
  },
  {
    src: 'screenshots/shot-journal.png',
    title: 'Журнал обходів, Графік трендів та імпорт із телефона',
    desc: 'Фіксуйте результати кожного обходу (Норма / Поїдання / Активність), імпортуйте польові звіти .tochka з Android, друкуйте Акт PDF та показуйте аудиторам динаміку активності.',
    isMobile: false,
  },
  {
    src: 'screenshots/shot-mobile-qr.png',
    title: 'Android «Tochka Інспектор» v2.4.1 — Польовий QR-обхід',
    desc: 'Швидкий QR-сканер (BarcodeDetector + jsQR) із ліхтариком для темних складів: 1 натискання на статус пастки, авточас перевірки, лічильник зауважень і відправка звіту .tochka у месенджер.',
    isMobile: true,
  },
  {
    src: 'screenshots/shot-mobile-sketch.png',
    title: 'Android «Tochka Інспектор» v2.4.1 — Мобільний CAD-скетчер',
    desc: 'Малюйте план об’єкта пальцем із магнітною прив’язкою стін, кімнатами, дверима, обладнанням, зонами й пастками прямо на виїзді та надсилайте готовий .tochka в офіс на Windows-ПК.',
    isMobile: true,
  },
];

const stageWrapEl = document.getElementById('stage-wrap');
const stageImg = document.getElementById('stage-img');
const stageTitle = document.getElementById('stage-title');
const stageDesc = document.getElementById('stage-desc');
const tabBtns = document.querySelectorAll('.shot-tab');
const thumbBtns = document.querySelectorAll('.shot-thumb');

let currentShotIdx = 0;

function selectShot(idx) {
  const safeIdx = ((idx % SHOTS.length) + SHOTS.length) % SHOTS.length;
  const shot = SHOTS[safeIdx];
  if (!shot || !stageImg) return;
  currentShotIdx = safeIdx;
  stageImg.src = shot.src;
  stageImg.alt = shot.title;
  if (stageWrapEl) stageWrapEl.classList.toggle('is-mobile-shot', Boolean(shot.isMobile));
  if (stageTitle) stageTitle.textContent = shot.title;
  if (stageDesc) stageDesc.textContent = shot.desc;
  tabBtns.forEach((b, i) => {
    const active = i === safeIdx;
    b.classList.toggle('active', active);
    if (active && window.innerWidth <= 760) {
      b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  });
  thumbBtns.forEach((b, i) => b.classList.toggle('active', i === safeIdx));
}

tabBtns.forEach((btn, idx) => btn.addEventListener('click', () => selectShot(idx)));
thumbBtns.forEach((btn, idx) => btn.addEventListener('click', () => selectShot(idx)));

// Touch swipe support for screenshots stage on mobile
let lastSwipeAt = 0;
const stageWrap = document.querySelector('.shots-stage-img');
if (stageWrap) {
  let touchStartX = 0;
  let touchStartY = 0;
  stageWrap.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  stageWrap.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      lastSwipeAt = Date.now();
      selectShot(dx < 0 ? currentShotIdx + 1 : currentShotIdx - 1);
    }
  }, { passive: true });
}

// Fullscreen Lightbox for screenshots
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');

function openLightbox(src, caption) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  if (lightboxCaption) lightboxCaption.textContent = caption || '';
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-zoom]').forEach((el) => {
  el.addEventListener('click', () => {
    if (Date.now() - lastSwipeAt < 350) return;
    const img = el.querySelector('img');
    if (img) openLightbox(img.src, img.alt);
  });
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

// FAQ Accordion
document.querySelectorAll('.faq-q').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    if (item) item.classList.toggle('open');
  });
});

// Smooth cross-page transitions for internal navigation
(function initSmoothPageTransitions() {
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('is-page-leaving');
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (link.hasAttribute('download') || link.target === '_blank') return;

    const href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

    let dest;
    try {
      dest = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    if (dest.origin !== window.location.origin) return;
    if (dest.pathname === window.location.pathname && dest.hash) return;

    e.preventDefault();
    document.body.classList.add('is-page-leaving');
    setTimeout(() => {
      window.location.href = dest.href;
    }, 180);
  });
})();
