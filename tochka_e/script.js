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

// Interactive Live Screenshots Switcher (Tochka Elektrik v2.2.1)
const SHOTS = [
  {
    src: 'screenshots/shot-2d.png',
    title: '2D План у міліметрах — стіни, електроточки та авто-траси',
    desc: '81 елемент (розетки, вимикачі, світло, техніка, щити, СЕС), матеріали стін (Бетон / Цегла / Газоблок / ГКЛ), підсвітка груп щита, авто-траси пучками, сітка спотів, підкладка PDF/БТІ та імпорт/експорт DXF.',
  },
  {
    src: 'screenshots/shot-elevation.png',
    title: 'Розгортка стін (Вид збоку) — висоти монтажу та штроби',
    desc: 'Редагуйте точні висоти розеток і вимикачів у міліметрах від підлоги та стелі, накладайте меблі на просвіт, збирайте багатопостові рамки (1–5 постів) і прокладайте штроби прямо на стіні.',
  },
  {
    src: 'screenshots/shot-panel.png',
    title: 'Конструктор щитової DIN — автомати, однолінійна схема та наліпки 1:1',
    desc: '41 DIN-модуль (Hager, ABB, Schneider), авто-збірка щита в 1 клік із плану, балансування 3 фаз, автоматична однолінійна схема та генерація фірмових наліпок на щит у масштабі 1:1 (PDF).',
  },
  {
    src: 'screenshots/shot-lab.png',
    title: 'Лабораторія — симулятор навантаження, СЕС та 24-год блекауту',
    desc: 'Вмикайте прилади на групах, тестуйте ПЗВ (35 мА) і пусковий струм ×3.5, моделюйте графіки відключень (4/4 год) та підбирайте оптимальну ємність АКБ LiFePO4, інвертора і сонячних панелей.',
  },
  {
    src: 'screenshots/shot-3d.png',
    title: 'Інтерактивний 3D-перегляд (Three.js) із 3D-кабелями та Рентгеном стін',
    desc: 'Повноцінна 3D-модель приміщення з текстурами цегли, газоблоку й бетону, прорізами вікон/дверей, DIN-щитом, освітленням, 3D-трасами кабелів (гофра, стяжка, штроба) та режимом «Рентген стін».',
  },
  {
    src: 'screenshots/shot-bom.png',
    title: 'Специфікація та Кошторис — автоматичний підрахунок матеріалів і робіт',
    desc: 'Точний підрахунок кабелів (горизонталь + вертикальні спуски + запас %), отворів під підрозетники й штроблення по матеріалах стін, власний прайс-лист (грн/$), експорт в Excel та КП PDF.',
  },
];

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
