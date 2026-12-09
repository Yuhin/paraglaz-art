/* ============================================================
   PARAGLAZ · paraglaz.art — logic
   Loader 0–100% → gate (register / guest) → main
   Tabs navigation · EN / RU / ZH
   ============================================================ */

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none)').matches;
const D = prefersReduced ? 0.001 : 1;

/* ---------------- Защита контента: запрет копирования и скачивания ---------------- */
(function protectContent() {
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('dragstart', e => {
    const t = e.target;
    if (t && t.closest && t.closest('img, video, canvas, a, [data-protect]')) e.preventDefault();
  });
  ['copy', 'cut'].forEach(evt =>
    document.addEventListener(evt, e => e.preventDefault())
  );
  document.addEventListener('selectstart', e => {
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea')) return;
    e.preventDefault();
  });
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ['s', 'u', 'p', 'a'].includes(k)) e.preventDefault();
    if (e.key === 'PrintScreen') e.preventDefault();
  });
  window.addEventListener('beforeprint', e => e.preventDefault());
  /* прячем адреса медиа от простого «сохранить как» */
  document.querySelectorAll('img, video').forEach(m => m.setAttribute('draggable', 'false'));
})();

/* ---------------- Language ---------------- */
const LANG_KEY = 'paraglaz_lang';
const LANGS = [
  { id: 'en', label: 'EN' },
  { id: 'ru', label: 'RU' },
  { id: 'zh', label: '中' },
];
let currentLang = localStorage.getItem(LANG_KEY) || 'en';
const t = key => (window.I18N[currentLang] && window.I18N[currentLang][key]) || (window.I18N.en[key] || '');

function buildLang(container) {
  if (!container) return;
  LANGS.forEach(l => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = l.label;
    b.dataset.lang = l.id;
    b.addEventListener('click', () => setLang(l.id));
    container.appendChild(b);
  });
}

function setLang(lang) {
  if (!window.I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  applyLang(lang);
  document.querySelectorAll('.lang button').forEach(b => {
    b.classList.toggle('is-active', b.dataset.lang === lang);
  });
  document.dispatchEvent(new CustomEvent('paraglaz:lang', { detail: lang }));
}

buildLang(document.getElementById('langSwitcher'));
buildLang(document.getElementById('gateLang'));

/* ---------------- Session ---------------- */
const SESSION_KEY = 'paraglaz_session';
const getSession = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; } };
const setSession = s => localStorage.setItem(SESSION_KEY, JSON.stringify(s));
const clearSession = () => localStorage.removeItem(SESSION_KEY);

/* ---------------- Lenis ---------------- */
let lenis = null;
function startLenis() { if (lenis && !rafStalled) lenis.start(); }
function stopLenis() { if (lenis) lenis.stop(); }

if (!prefersReduced && window.Lenis) {
  lenis = new Lenis({
    duration: 1.15,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  window.lenis = lenis;
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

/* ---------------- Страховка ленивой загрузки ----------------
   Если IntersectionObserver не срабатывает (замороженный композитор,
   фоновые вкладки) — принудительно догружаем обложки в зоне видимости. */
function forceLazyInView() {
  const cards = document.querySelectorAll('.card__media img[loading="lazy"]');
  if (!cards.length) return;
  const limit = window.innerHeight + 600;
  cards.forEach(img => {
    if (img.getBoundingClientRect().top < limit) img.loading = 'eager';
  });
}
addEventListener('scroll', forceLazyInView, { passive: true });
setTimeout(forceLazyInView, 2500);
setInterval(forceLazyInView, 1200);   // на случай, если scroll-события не приходят

/* ---------------- Anchors ---------------- */
document.querySelectorAll('[data-scroll]').forEach(el => {
  el.addEventListener('click', e => {
    const href = el.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -70 });
    else target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ---------------- Toast ---------------- */
let toastEl = null;
function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  gsap.killTweensOf(toastEl);
  gsap.fromTo(toastEl, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .4 * D, ease: 'power3.out' });
  gsap.to(toastEl, { opacity: 0, y: -10, delay: 2.6, duration: .4, onComplete: () => gsap.set(toastEl, { opacity: 0 }) });
}

/* ---------------- Loader: инженерная трансформация деталей ---------------- */
const loader = document.getElementById('loader');
const loaderStage = document.querySelector('.loader__stage');
const loaderG = document.getElementById('loaderG');
const loaderPct = document.getElementById('loaderPct');
const gate = document.getElementById('gate');
const gateForm = document.getElementById('gateForm');
const gateError = document.getElementById('gateError');
const nav = document.getElementById('nav');

/* Каждая иконка — ровно 6 деталей, чтобы части перелетали между иконками */
const ICONS = [
  { /* камера */
    shapes: [
      { t: 'circle', cx: 27, cy: 23, r: 7 },
      { t: 'circle', cx: 49, cy: 23, r: 7 },
      { t: 'rect', x: 18, y: 31, w: 40, h: 35, rx: 5 },
      { t: 'circle', cx: 38, cy: 46, r: 8 },
      { t: 'path', d: 'M58 39l20-10v30l-20-10z' },
      { t: 'path', d: 'M24 31v-8h14v8' },
    ],
  },
  { /* хлопушка */
    shapes: [
      { t: 'rect', x: 18, y: 44, w: 60, h: 26, rx: 2 },
      { t: 'path', d: 'M18 44l8-18h60l-8 18' },
      { t: 'path', d: 'M32 26l6 18' },
      { t: 'path', d: 'M48 26l6 18' },
      { t: 'path', d: 'M64 26l6 18' },
      { t: 'path', d: 'M26 54h44' },
    ],
  },
  { /* микрофон */
    shapes: [
      { t: 'rect', x: 42, y: 10, w: 12, h: 24, rx: 6 },
      { t: 'path', d: 'M45 16h6' },
      { t: 'path', d: 'M45 21h6' },
      { t: 'path', d: 'M42 34h12l-2 24h-8z' },
      { t: 'path', d: 'M45 42h6' },
      { t: 'path', d: 'M48 58v8' },
    ],
  },
  { /* кино — плёнка */
    shapes: [
      { t: 'rect', x: 22, y: 22, w: 52, h: 52, rx: 3 },
      { t: 'path', d: 'M22 30h52' },
      { t: 'path', d: 'M22 66h52' },
      { t: 'rect', x: 27, y: 36, w: 11, h: 24, rx: 1 },
      { t: 'rect', x: 43, y: 36, w: 11, h: 24, rx: 1 },
      { t: 'rect', x: 59, y: 36, w: 11, h: 24, rx: 1 },
    ],
  },
  { /* ИИ — чип */
    shapes: [
      { t: 'rect', x: 32, y: 32, w: 32, h: 32, rx: 5 },
      { t: 'circle', cx: 48, cy: 48, r: 7 },
      { t: 'path', d: 'M40 32V20' },
      { t: 'path', d: 'M56 32V20' },
      { t: 'path', d: 'M40 64v12' },
      { t: 'path', d: 'M56 64v12' },
    ],
  },
  { /* галерея — кадр */
    shapes: [
      { t: 'rect', x: 20, y: 24, w: 56, h: 48, rx: 3 },
      { t: 'circle', cx: 34, cy: 38, r: 5 },
      { t: 'path', d: 'M20 64l14-14 10 8 12-10 14 14' },
      { t: 'path', d: 'M20 72h56' },
      { t: 'path', d: 'M28 24v48' },
      { t: 'path', d: 'M68 24v48' },
    ],
  },
  { /* книги */
    shapes: [
      { t: 'path', d: 'M48 28c-8-8-20-8-28-4v46c8-4 20-4 28 4 8-8 20-8 28-4V24c-8-4-20-4-28 4z' },
      { t: 'path', d: 'M48 28v46' },
      { t: 'path', d: 'M32 42h12' },
      { t: 'path', d: 'M32 50h12' },
      { t: 'path', d: 'M52 42h12' },
      { t: 'path', d: 'M52 50h12' },
    ],
  },
  { /* звук — волна */
    shapes: [
      { t: 'rect', x: 16, y: 44, w: 8, h: 8, rx: 1 },
      { t: 'rect', x: 30, y: 34, w: 8, h: 28, rx: 1 },
      { t: 'rect', x: 44, y: 24, w: 8, h: 48, rx: 1 },
      { t: 'rect', x: 58, y: 34, w: 8, h: 28, rx: 1 },
      { t: 'rect', x: 72, y: 44, w: 8, h: 8, rx: 1 },
      { t: 'circle', cx: 48, cy: 48, r: 2.5 },
    ],
  },
  { /* свет — прожектор */
    shapes: [
      { t: 'path', d: 'M34 20h28l8 18H26z' },
      { t: 'path', d: 'M48 38v14' },
      { t: 'path', d: 'M40 60h16' },
      { t: 'path', d: 'M22 66h10' },
      { t: 'path', d: 'M64 66h10' },
      { t: 'path', d: 'M48 64v14' },
    ],
  },
  { /* наушники */
    shapes: [
      { t: 'path', d: 'M28 58V40a20 20 0 0 1 40 0v18' },
      { t: 'rect', x: 22, y: 56, w: 12, h: 20, rx: 5 },
      { t: 'rect', x: 62, y: 56, w: 12, h: 20, rx: 5 },
      { t: 'path', d: 'M32 62h4' },
      { t: 'path', d: 'M60 62h4' },
      { t: 'path', d: 'M48 22v-6' },
    ],
  },
  { /* ножницы — монтаж */
    shapes: [
      { t: 'circle', cx: 26, cy: 68, r: 8 },
      { t: 'circle', cx: 70, cy: 68, r: 8 },
      { t: 'path', d: 'M32 62L72 22' },
      { t: 'path', d: 'M66 64L24 24' },
      { t: 'path', d: 'M40 54l8 8' },
      { t: 'path', d: 'M58 54l-8 8' },
    ],
  },
  { /* play */
    shapes: [
      { t: 'rect', x: 18, y: 18, w: 60, h: 60, rx: 8 },
      { t: 'path', d: 'M42 34l20 14-20 14z' },
      { t: 'path', d: 'M48 18v60' },
      { t: 'path', d: 'M30 18v60' },
      { t: 'path', d: 'M66 18v60' },
      { t: 'path', d: 'M18 48h60' },
    ],
  },
  { /* нота */
    shapes: [
      { t: 'path', d: 'M38 64V26l30-8v36' },
      { t: 'circle', cx: 32, cy: 64, r: 9 },
      { t: 'circle', cx: 62, cy: 56, r: 9 },
      { t: 'path', d: 'M38 36l30-8' },
      { t: 'path', d: 'M38 46l30-8' },
      { t: 'path', d: 'M48 20v-8' },
    ],
  },
  { /* объектив */
    shapes: [
      { t: 'circle', cx: 48, cy: 48, r: 26 },
      { t: 'circle', cx: 48, cy: 48, r: 16 },
      { t: 'circle', cx: 48, cy: 48, r: 7 },
      { t: 'path', d: 'M48 22v10' },
      { t: 'path', d: 'M48 64v10' },
      { t: 'path', d: 'M22 48h10' },
    ],
  },
  { /* сценарий */
    shapes: [
      { t: 'rect', x: 26, y: 16, w: 44, h: 64, rx: 3 },
      { t: 'path', d: 'M34 28h28' },
      { t: 'path', d: 'M34 38h28' },
      { t: 'path', d: 'M34 48h20' },
      { t: 'path', d: 'M34 58h28' },
      { t: 'path', d: 'M34 68h16' },
    ],
  },
  { /* проектор */
    shapes: [
      { t: 'rect', x: 22, y: 34, w: 52, h: 28, rx: 4 },
      { t: 'circle', cx: 34, cy: 48, r: 8 },
      { t: 'path', d: 'M62 40l12 4v8l-12 4z' },
      { t: 'path', d: 'M34 62v10' },
      { t: 'path', d: 'M28 72h12' },
      { t: 'path', d: 'M48 62v10' },
    ],
  },
  { /* попкорн */
    shapes: [
      { t: 'path', d: 'M32 40l-6 40h44l-6-40' },
      { t: 'path', d: 'M32 40h32' },
      { t: 'circle', cx: 38, cy: 32, r: 6 },
      { t: 'circle', cx: 50, cy: 28, r: 6 },
      { t: 'circle', cx: 60, cy: 34, r: 6 },
      { t: 'path', d: 'M40 56h16' },
    ],
  },
  { /* билет */
    shapes: [
      { t: 'rect', x: 16, y: 34, w: 64, h: 28, rx: 4 },
      { t: 'path', d: 'M16 44h64' },
      { t: 'path', d: 'M16 54h64' },
      { t: 'path', d: 'M36 34v28' },
      { t: 'path', d: 'M60 34v28' },
      { t: 'circle', cx: 48, cy: 48, r: 4 },
    ],
  },
  { /* награда */
    shapes: [
      { t: 'path', d: 'M48 18l9 18 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3z' },
      { t: 'circle', cx: 48, cy: 44, r: 5 },
      { t: 'path', d: 'M40 62h16' },
      { t: 'path', d: 'M42 62l-8 24' },
      { t: 'path', d: 'M54 62l8 24' },
      { t: 'path', d: 'M34 86h28' },
    ],
  },
  { /* спутник */
    shapes: [
      { t: 'path', d: 'M30 60a24 24 0 0 1 36-24' },
      { t: 'path', d: 'M48 36l10-14' },
      { t: 'circle', cx: 60, cy: 20, r: 3 },
      { t: 'path', d: 'M42 66h12' },
      { t: 'path', d: 'M48 60v6' },
      { t: 'path', d: 'M34 78h28' },
    ],
  },
];

function shapeEl(s) {
  if (s.t === 'circle') return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}"/>`;
  if (s.t === 'rect') return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.rx}"/>`;
  return `<path d="${s.d}"/>`;
}

function prepShape(el) {
  const bb = el.getBBox();
  gsap.set(el, { svgOrigin: `${bb.x + bb.width / 2} ${bb.y + bb.height / 2}` });
}

function renderIcon(idx) {
  loaderG.innerHTML = ICONS[idx].shapes.map(shapeEl).join('');
  Array.from(loaderG.children).forEach(prepShape);
}

/* разборка на детали + сборка в следующую иконку */
function morphTo(idx) {
  const cur = Array.from(loaderG.children);
  if (!cur.length) { renderIcon(idx); return; }
  const from = cur.map((el, i) => {
    const bb = el.getBBox();
    const hx = bb.x + bb.width / 2, hy = bb.y + bb.height / 2;
    const dx = hx - 48, dy = hy - 48;
    const len = Math.hypot(dx, dy) || 1;
    const targetDist = len + 16 + (i % 3) * 5;
    return { hx, hy, sx: 48 + (dx / len) * targetDist, sy: 48 + (dy / len) * targetDist };
  });
  gsap.to(cur, {
    duration: .16, ease: 'power2.in', stagger: .008,
    x: i => from[i].sx - from[i].hx,
    y: i => from[i].sy - from[i].hy,
    rotation: i => (i % 2 ? 1 : -1) * (40 + i * 12),
    scale: .5, opacity: .25,
    onComplete: () => {
      renderIcon(idx);
      const nxt = Array.from(loaderG.children);
      const to = nxt.map(el => {
        const bb = el.getBBox();
        return { hx: bb.x + bb.width / 2, hy: bb.y + bb.height / 2 };
      });
      gsap.set(nxt, {
        x: i => from[i].sx - to[i].hx,
        y: i => from[i].sy - to[i].hy,
        rotation: i => (i % 2 ? 1 : -1) * (40 + i * 12),
        scale: .5, opacity: .25,
      });
      gsap.to(nxt, {
        duration: .22, ease: 'back.out(1.7)', stagger: .01,
        x: 0, y: 0, rotation: 0, scale: 1, opacity: 1,
      });
    },
  });
}

const SLOT = 0.3;   // время показа одной иконки
const MORPH = 0.14; // длительность перелёта
const TOTAL = ICONS.length * SLOT;

const counter = { v: 0 };

let loaderFinished = false;
function afterLoader() {
  if (loaderFinished) return;
  loaderFinished = true;
  const s = getSession();
  if (s) enterSite(true);
  else showGate();
}

/* Страховка: если rAF завис (фоновая вкладка, энергосбережение,
    headless-окружение) — переключаем GSAP на таймер и форсируем
   завершение лоадера, чтобы сайт не оставался залоченным. */
let rafStalled = false;
setTimeout(() => {
  if (window.gsap && gsap.ticker.time < 1) {
    rafStalled = true;
    if (gsap.ticker.useRAF) gsap.ticker.useRAF(false);
    if (window.lenis) lenis.stop();   // отключаем сглаживание, чтобы работал нативный скролл
  }
}, 1200);
setTimeout(() => {
  if (!loaderFinished) {
    gsap.set(loader, { display: 'none' });
    afterLoader();
  }
}, 9000);

if (!window.gsap) {
  loader.style.display = 'none';
  afterLoader();
} else if (prefersReduced) {
  renderIcon(0);
  gsap.set(loader, { display: 'none' });
  afterLoader();
} else {
  gsap.set(nav, { opacity: 0, y: -18 });
  renderIcon(0);
  gsap.fromTo(loaderStage, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .45, ease: 'power2.out' });
  const tl = gsap.timeline({ onComplete: afterLoader });
  tl.fromTo(counter, { v: 0 }, {
    v: 100, duration: TOTAL, ease: 'none',
    onUpdate: () => { loaderPct.textContent = Math.round(counter.v); },
  }, 0);
  for (let i = 0; i < ICONS.length - 1; i++) {
    tl.add(() => morphTo(i + 1), (i + 1) * SLOT - MORPH);
  }
  tl.to(loader, { yPercent: -100, duration: .85, ease: 'power4.inOut' }, '+=.15');
  tl.set(loader, { display: 'none' });
}

/* ---------------- Gate ---------------- */
function showGate() {
  gate.style.display = 'flex';
  document.body.classList.add('is-locked');
  stopLenis();
  if (!prefersReduced) {
    gsap.fromTo('.gate__word, .gate__tag, .gate__options, .gate__note',
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: .7 * D, stagger: .08, ease: 'power3.out' });
  }
}

function enterSite(isReturn) {
  const s = getSession();
  document.body.classList.add('is-entered');
  gsap.to(gate, {
    yPercent: -100, duration: .8 * D, ease: 'power4.inOut',
    onComplete: () => gsap.set(gate, { display: 'none' }),
  });
  document.body.classList.remove('is-locked');
  startLenis();
  if (!prefersReduced) {
    gsap.from('.hero__meta, .hero__title, .hero__text, .hero__cta, .hero__scroll',
      { y: 30, opacity: 0, duration: .9 * D, stagger: .1, ease: 'power3.out', delay: .15 * D });
    gsap.fromTo(nav, { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: .8 * D, ease: 'power3.out', delay: .05 * D });
  } else {
    gsap.set(nav, { opacity: 1, y: 0 });
  }
  /* Страховка при замороженном тикере GSAP (фоновая вкладка):
     принудительно выставляем конечное состояние, чтобы сайт не блокировался. */
  setTimeout(() => gsap.set(gate, { display: 'none' }), 1500);
  setTimeout(() => {
    gsap.set(nav, { opacity: 1, y: 0 });
    if (!prefersReduced) gsap.set('.hero__meta, .hero__title, .hero__text, .hero__cta, .hero__scroll', { opacity: 1, y: 0 });
  }, 1700);
  if (isReturn && s) toast(t('toast.welcome') + (s.name || 'guest'));
  ScrollTrigger.refresh();
}

document.querySelector('[data-action="register"]').addEventListener('click', () => {
  gate.classList.add('is-registering');
  if (!prefersReduced) {
    gsap.from('.gate__form > *', { y: 18, opacity: 0, duration: .5 * D, stagger: .06, ease: 'power3.out' });
  }
});

document.querySelector('[data-action="guest"]').addEventListener('click', () => {
  setSession({ name: 'Guest', guest: true, ts: Date.now() });
  enterSite(false);
});

document.querySelector('[data-action="back"]').addEventListener('click', () => {
  gate.classList.remove('is-registering');
  gateError.textContent = '';
});

gateForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = gateForm.name.value.trim();
  const email = gateForm.email.value.trim();
  const pass = gateForm.password.value;
  if (!name) { gateError.textContent = t('gate.err.name'); return; }
  if (!email.includes('@')) { gateError.textContent = t('gate.err.email'); return; }
  if (pass.length < 4) { gateError.textContent = t('gate.err.pass'); return; }
  setSession({ name, email, guest: false, ts: Date.now() });
  enterSite(false);
});

document.querySelectorAll('[data-action="logout"]').forEach(b => {
  b.addEventListener('click', () => { clearSession(); location.reload(); });
});

/* ---------------- Tabs: scrollspy ---------------- */
const tabLinks = Array.from(document.querySelectorAll('.nav__tabs a'));
const spySections = tabLinks
  .map(a => document.querySelector(a.getAttribute('href')))
  .filter(Boolean);

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 40);
  const y = window.scrollY + window.innerHeight * 0.35;
  let current = spySections[0];
  spySections.forEach(s => { if (s.offsetTop <= y) current = s; });
  tabLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + current.id));
}, { passive: true });

/* ---------------- Journal: filter ---------------- */
const filterWrap = document.getElementById('journalFilter');
const selectBtn = document.getElementById('journalSelect');
let activeCat = 'all';

if (filterWrap && selectBtn) {
  const dropdownBtns = filterWrap.querySelectorAll('.journal__dropdown button');
  selectBtn.addEventListener('click', e => {
    e.stopPropagation();
    filterWrap.classList.toggle('is-open');
  });
  document.addEventListener('click', e => {
    if (!filterWrap.contains(e.target)) filterWrap.classList.remove('is-open');
  });
  dropdownBtns.forEach(b => {
    b.addEventListener('click', () => {
      activeCat = b.dataset.filter;
      const label = document.getElementById('journalSelectLabel');
      if (label) label.textContent = b.textContent;
      dropdownBtns.forEach(x => x.classList.toggle('is-active', x === b));
      filterWrap.classList.remove('is-open');
      applyCardFilter();
    });
  });
}

function applyCardFilter() {
  const cards = gsap.utils.toArray('.card');
  const visible = cards.filter(c => activeCat === 'all' || c.dataset.category === activeCat);
  if (prefersReduced) {
    cards.forEach(c => { c.style.display = visible.includes(c) ? '' : 'none'; });
    return;
  }
  gsap.to(cards, {
    opacity: 0, y: 10, duration: .22 * D, stagger: .015, ease: 'power2.in',
    onComplete: () => {
      cards.forEach(c => { c.style.display = visible.includes(c) ? '' : 'none'; });
      if (visible.length) {
        gsap.fromTo(visible,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: .45 * D, stagger: .05, ease: 'power3.out', overwrite: true });
      }
    },
  });
}

/* ---------------- Services: accordion ---------------- */
document.querySelectorAll('.svc').forEach(svc => {
  const head = svc.querySelector('.svc__head');
  const body = svc.querySelector('.svc__body');
  if (!head || !body) return;
  gsap.set(body, { height: 0 });
  head.addEventListener('click', () => {
    const isOpen = svc.classList.contains('is-open');
    document.querySelectorAll('.svc.is-open').forEach(o => {
      o.classList.remove('is-open');
      gsap.to(o.querySelector('.svc__body'), { height: 0, duration: .55 * D, ease: 'power3.inOut' });
    });
    if (!isOpen) {
      svc.classList.add('is-open');
      gsap.to(body, { height: 'auto', duration: .55 * D, ease: 'power3.inOut' });
    }
  });
});

/* ---------------- Скролл-нарратив: заголовки, каскад, кроссфейд ---------------- */
if (!prefersReduced) {
  /* Заголовки секций — параллакс, привязанный к скроллу */
  gsap.utils.toArray('main section .section-title').forEach(t => {
    gsap.fromTo(t, { y: 84, opacity: 0 }, {
      y: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: t, start: 'top 98%', end: 'top 40%', scrub: true }
    });
  });

  /* Цифры-индексы секций — параллакс в противофазе */
  gsap.utils.toArray('.section-index').forEach(el => {
    gsap.fromTo(el, { yPercent: 90, opacity: 0 }, {
      yPercent: -90, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 100%', end: 'bottom 0%', scrub: true }
    });
  });

  /* Каскадное появление содержимого секций */
  gsap.utils.toArray('main section').forEach(sec => {
    const items = Array.from(sec.querySelectorAll('[data-reveal]'));
    if (!items.length) return;
    gsap.fromTo(items, { y: 48, opacity: 0 }, {
      y: 0, opacity: 1, ease: 'power3.out', duration: .85 * D,
      stagger: items.length > 1 ? .1 : 0,
      scrollTrigger: { trigger: sec, start: 'top 76%', once: true }
    });
  });

  /* Кроссфейд: hero растворяется при уходе */
  gsap.to('.hero', {
    opacity: .25, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
} else {
  gsap.set('[data-reveal]', { opacity: 1, y: 0 });
}

/* ---------------- Скролл-райл ---------------- */
const rail = document.getElementById('rail');
const railFill = document.getElementById('railFill');
const railDots = document.getElementById('railDots');
if (rail && railFill && railDots) {
  const railSections = gsap.utils.toArray('main section');
  const RAIL_KEYS = { top: 'rail.home', hero: 'rail.home', contact: 'rail.contact', about: 'rail.about', media: 'rail.media', free: 'rail.free', academy: 'rail.academy', gallery: 'rail.gallery', blog: 'rail.blog', forum: 'rail.forum', shop: 'rail.shop', friends: 'rail.friends', faq: 'rail.faq' };

  function railLabel(sec, i) {
    const d = window.I18N[currentLang] || window.I18N.en;
    return (sec.querySelector('.section-title')?.textContent
      || d[RAIL_KEYS[sec.id]]
      || (sec.classList.contains('hero') ? d['rail.home'] : '')
      || sec.id || String(i + 1)).trim();
  }

  const dotBtns = railSections.map((sec, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rail__dot';
    const t = railLabel(sec, i);
    b.innerHTML = `<span class="rail__dot-label">${t}</span>`;
    b.setAttribute('aria-label', t);
    b.addEventListener('click', () => {
      const target = sec.getBoundingClientRect().top + window.scrollY - 60;
      if (lenis && !rafStalled) lenis.scrollTo(target, { duration: 1.1 });
      else window.scrollTo({ top: target, behavior: 'smooth' });
    });
    railDots.appendChild(b);
    return b;
  });

  document.addEventListener('paraglaz:lang', () => {
    dotBtns.forEach((b, i) => {
      const t = railLabel(railSections[i], i);
      b.querySelector('.rail__dot-label').textContent = t;
      b.setAttribute('aria-label', t);
    });
  });

  const updateRail = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    railFill.style.height = (p * 100).toFixed(2) + '%';
    let active = 0;
    railSections.forEach((sec, i) => {
      if (sec.getBoundingClientRect().top < window.innerHeight * 0.5) active = i;
    });
    dotBtns.forEach((b, i) => b.classList.toggle('is-active', i === active));
  };

  addEventListener('scroll', updateRail, { passive: true });
  addEventListener('resize', () => {
    updateRail();
    if (doodleLayer) doodleLayer.style.height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) + 'px';
  });
  setInterval(updateRail, 500);
  updateRail();
  if (!prefersReduced) {
    gsap.to(railFill, {
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3,
        onUpdate: self => { railFill.style.height = (self.progress * 100).toFixed(2) + '%'; } }
    });
  }
}

/* ---------------- Абстрактный слой: 8 арт-объектов из рефов ---------------- */
const DOODLE_SVGS = [
  /* 1 · Руки с проводами → звезда */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M18 122 C36 110 54 116 62 130 C69 142 62 158 46 162 C30 166 14 156 12 140" stroke="#EDE8DC" stroke-width="1.6"/>
    <path d="M182 122 C164 110 146 116 138 130 C131 142 138 158 154 162 C170 166 186 156 188 140" stroke="#EDE8DC" stroke-width="1.6"/>
    <path d="M62 138 C84 130 98 126 112 120" stroke="#EDE8DC" stroke-width="1.4"/>
    <path d="M138 138 C116 130 102 126 88 120" stroke="#EDE8DC" stroke-width="1.4"/>
    <path d="M100 74 L105 90 L120 94 L105 98 L100 114 L95 98 L80 94 L95 90 Z" stroke="#CD8110" stroke-width="1.8"/>
    <path d="M100 56v10M100 118v10M76 88h10M114 88h10" stroke="#CD8110" stroke-width="1.4" opacity=".7"/>
  </svg>`,
  /* 2 · Клубок штрихов + фигура */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M24 46 C56 26 92 66 70 88 C48 110 26 78 52 58 C78 38 100 78 74 98 C48 118 22 92 48 72" stroke="#EDE8DC" stroke-width="1.3"/>
    <path d="M36 36 C68 22 96 58 80 84" stroke="#EDE8DC" stroke-width="1.2" opacity=".55"/>
    <path d="M34 108 C60 96 88 122 64 140" stroke="#EDE8DC" stroke-width="1.2" opacity=".35"/>
    <circle cx="146" cy="112" r="9" stroke="#CD8110" stroke-width="1.4"/>
    <path d="M146 121 L143 150 M143 150 L124 172 M143 150 L162 170 M145 132 L126 120 M145 132 L164 122" stroke="#EDE8DC" stroke-width="1.4"/>
  </svg>`,
  /* 3 · Танцоры (три фазы, три цвета) */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <g opacity=".95"><circle cx="66" cy="58" r="8" stroke="#C0392B" stroke-width="1.5"/><path d="M66 66 L62 108 M62 108 L46 140 M62 108 L80 138 M66 76 L50 94 M66 76 L84 90" stroke="#C0392B" stroke-width="1.5"/></g>
    <g opacity=".6"><circle cx="102" cy="50" r="8" stroke="#2E5FA3" stroke-width="1.5"/><path d="M102 58 L98 102 M98 102 L82 134 M98 102 L118 132 M102 68 L84 84 M102 68 L124 82" stroke="#2E5FA3" stroke-width="1.5"/></g>
    <g opacity=".35"><circle cx="138" cy="60" r="8" stroke="#E0B13C" stroke-width="1.5"/><path d="M138 68 L134 110 M134 110 L118 142 M134 110 L154 138" stroke="#E0B13C" stroke-width="1.5"/></g>
  </svg>`,
  /* 4 · Глаз с радужкой */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M20 100 C55 62 145 62 180 100 C145 138 55 138 20 100 Z" stroke="#EDE8DC" stroke-width="1.6"/>
    <circle cx="100" cy="100" r="24" stroke="#CD8110" stroke-width="1.7"/>
    <circle cx="100" cy="100" r="9" fill="#CD8110" stroke="none"/>
    <path d="M100 62v12M100 126v12M62 100h12M126 100h12" stroke="#EDE8DC" stroke-width="1.2" opacity=".6"/>
  </svg>`,
  /* 5 · Глаз всевидящий (в треугольнике) */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M100 32 L176 156 L24 156 Z" stroke="#EDE8DC" stroke-width="1.5"/>
    <path d="M58 128 C82 104 118 104 142 128 C118 146 82 146 58 128 Z" stroke="#EDE8DC" stroke-width="1.4"/>
    <circle cx="100" cy="126" r="13" stroke="#CD8110" stroke-width="1.6"/>
    <circle cx="100" cy="126" r="4" fill="#CD8110" stroke="none"/>
  </svg>`,
  /* 6 · Глаз с ресницами */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M24 104 C56 72 144 72 176 104 C144 136 56 136 24 104 Z" stroke="#EDE8DC" stroke-width="1.5"/>
    <circle cx="100" cy="104" r="20" stroke="#C0392B" stroke-width="1.6"/>
    <circle cx="100" cy="104" r="6" fill="#EDE8DC" stroke="none"/>
    <path d="M40 84 L34 76 M62 76 L58 66 M100 70 L100 58 M138 76 L142 66 M160 84 L166 76" stroke="#EDE8DC" stroke-width="1.3"/>
  </svg>`,
  /* 5 · Хаотичный угольный рисунок */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M22 42 C52 20 92 62 62 92 C32 122 82 142 102 100 C122 58 60 28 30 82 C4 132 92 162 132 110" stroke="#EDE8DC" stroke-width="1.1"/>
    <path d="M162 40 C142 72 182 102 150 132 C118 162 172 182 186 150" stroke="#EDE8DC" stroke-width="1.1" opacity=".7"/>
    <path d="M30 162 C70 142 122 182 162 152" stroke="#EDE8DC" stroke-width="1.1" opacity=".5"/>
    <path d="M52 22 C82 52 40 92 82 122" stroke="#C0392B" stroke-width="1.1" opacity=".85"/>
    <path d="M28 108 C58 96 92 128 66 152" stroke="#EDE8DC" stroke-width="1.1" opacity=".4"/>
  </svg>`,
  /* 6 · Глаз с вихрем */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M18 100 C58 58 142 58 182 100 C142 142 58 142 18 100 Z" stroke="#EDE8DC" stroke-width="1.5"/>
    <circle cx="100" cy="100" r="27" stroke="#CD8110" stroke-width="1.8"/>
    <path d="M100 100 m0 -18 a18 18 0 0 1 18 18 a12 12 0 0 1 -12 12 a7 7 0 0 1 -7 -7" stroke="#CD8110" stroke-width="1.6"/>
    <path d="M82 84 a22 22 0 0 1 26 -9" stroke="#C0392B" stroke-width="1.4" opacity=".8"/>
    <circle cx="100" cy="100" r="4" fill="#EDE8DC" stroke="none"/>
  </svg>`,
  /* 7 · Планеты + бюст */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <circle cx="60" cy="58" r="18" stroke="#EDE8DC" stroke-width="1.4"/>
    <path d="M32 48 C60 38 94 42 120 54" stroke="#2E5FA3" stroke-width="1.4"/>
    <circle cx="142" cy="90" r="10" stroke="#EDE8DC" stroke-width="1.4"/>
    <circle cx="38" cy="122" r="6" stroke="#EDE8DC" stroke-width="1.4"/>
    <path d="M120 154 C118 134 128 124 140 124 C152 124 160 134 158 154" stroke="#EDE8DC" stroke-width="1.4"/>
    <circle cx="140" cy="112" r="10" stroke="#CD8110" stroke-width="1.4"/>
    <path d="M134 108 L146 108" stroke="#EDE8DC" stroke-width="1.2" opacity=".7"/>
  </svg>`,
  /* 8 · Сотворение Адама + спиннер */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M18 132 C50 128 72 118 88 106 C94 102 98 105 100 111" stroke="#EDE8DC" stroke-width="1.5"/>
    <path d="M182 68 C158 74 140 84 126 94 C120 98 116 96 114 90" stroke="#EDE8DC" stroke-width="1.5"/>
    <path d="M100 34 a16 16 0 1 1 -16 16" stroke="#E0B13C" stroke-width="1.6" stroke-dasharray="3 3"/>
    <path d="M100 18v9" stroke="#EDE8DC" stroke-width="1.3" opacity=".7"/>
  </svg>`,
  /* 9 · Глаз со спиралью */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M22 102 C58 66 142 66 178 102 C142 138 58 138 22 102 Z" stroke="#EDE8DC" stroke-width="1.5"/>
    <path d="M100 102 m0 -20 a20 20 0 0 1 20 20 a14 14 0 0 1 -14 14 a8 8 0 0 1 -8 -8 a4 4 0 0 1 4 -4" stroke="#CD8110" stroke-width="1.7"/>
    <circle cx="100" cy="102" r="3" fill="#EDE8DC" stroke="none"/>
  </svg>`,
  /* 10 · Глаз-солнце */
  `<svg viewBox="0 0 200 200" fill="none" stroke-linecap="round">
    <path d="M26 100 C60 70 140 70 174 100 C140 130 60 130 26 100 Z" stroke="#EDE8DC" stroke-width="1.5"/>
    <circle cx="100" cy="100" r="21" stroke="#2E5FA3" stroke-width="1.6"/>
    <circle cx="100" cy="100" r="7" fill="#CD8110" stroke="none"/>
    <path d="M100 62v14M100 124v14M62 100h14M124 100h14M74 74l10 10M116 116l10 10M126 74l-10 10M84 116l-10 10" stroke="#EDE8DC" stroke-width="1.2" opacity=".75"/>
  </svg>`,
];

const DOODLE_TOGGLE = document.createElement('div');
DOODLE_TOGGLE.className = 'doodle-toggle';
DOODLE_TOGGLE.innerHTML = `<span>${(window.I18N[currentLang] || window.I18N.en)['doodle.label'] || 'Графика'}</span><button type="button" data-v="a">A</button><button type="button" data-v="b">B</button><button type="button" data-v="off">×</button>`;
document.addEventListener('paraglaz:lang', () => {
  const s = DOODLE_TOGGLE.querySelector('span');
  if (s) s.textContent = (window.I18N[currentLang] || window.I18N.en)['doodle.label'] || 'Графика';
});
document.body.appendChild(DOODLE_TOGGLE);

/* порядок показа: глаза чаще */
const DOODLE_ORDER = [7, 3, 10, 4, 11, 5, 0, 2, 6, 1, 8, 9];

let doodleLayer = null;
function buildDoodles(variant) {
  if (doodleLayer) doodleLayer.remove();
  doodleLayer = null;
  if (variant === 'off') { ScrollTrigger.refresh(); return; }

  doodleLayer = document.createElement('div');
  doodleLayer.className = 'doodles doodles--' + variant;
  doodleLayer.setAttribute('aria-hidden', 'true');
  doodleLayer.style.height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) + 'px';

  const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, 1);
  const spots = [];

  if (variant === 'a') {
    /* 8 объектов равномерно по ВСЕМУ лендингу, ниже hero */
    const N = 8;
    for (let i = 0; i < N; i++) {
      spots.push({
        x: (i % 2 === 0) ? 8 : 92,
        y: 0.105 + (i / (N - 1)) * 0.865,
        s: 210 + (i % 3) * 45,
        r: (i % 5 - 2) * 8,
        svg: DOODLE_SVGS[DOODLE_ORDER[i % DOODLE_ORDER.length]],
      });
    }
  } else {
    /* вариант B: плотно, по секциям, с акцентом на глаза */
    const secs = gsap.utils.toArray('main section');
    secs.forEach((sec, i) => {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      const y = Math.min(0.985, top / docH);
      spots.push({ x: 4,  y,                        s: 96 + (i % 3) * 30, r: (i % 5 - 2) * 9, svg: DOODLE_SVGS[DOODLE_ORDER[(i * 3) % DOODLE_ORDER.length]] });
      spots.push({ x: 94, y: Math.min(0.985, y + 0.06), s: 78 + (i % 4) * 26,  r: (i % 7 - 3) * 7, svg: DOODLE_SVGS[DOODLE_ORDER[(i * 3 + 1) % DOODLE_ORDER.length]] });
      spots.push({ x: 50, y: Math.min(0.985, y + 0.11), s: 52 + (i % 3) * 18,  r: (i % 9 - 4) * 6, svg: DOODLE_SVGS[DOODLE_ORDER[(i * 3 + 2) % DOODLE_ORDER.length]], mid: true });
    });
  }

  spots.forEach((sp, i) => {
    const el = document.createElement('div');
    el.className = 'doodles__item';
    el.style.left = sp.x + '%';
    el.style.top = (sp.y * 100) + '%';
    el.style.width = sp.s + 'px';
    el.style.height = sp.s + 'px';
    el.innerHTML = `<div class="doodles__in">${sp.svg}</div>`;
    if (sp.hero) el.style.zIndex = '3';
    doodleLayer.appendChild(el);

    /* линии проявляются от скролла (draw-in) */
    const shapes = el.querySelectorAll('svg path, svg circle, svg rect');
    shapes.forEach(sh => {
      sh.setAttribute('pathLength', '1');
      sh.style.strokeDasharray = '1';
      sh.style.strokeDashoffset = '1';
    });

    if (!prefersReduced) {
      const st = { trigger: el, start: 'top 95%', end: 'top 35%', scrub: true };
      gsap.fromTo(el, { opacity: 0, scale: .68, rotation: sp.r * 2.2 }, {
        opacity: sp.mid ? .45 : 1, scale: 1, rotation: sp.r, ease: 'none', scrollTrigger: st,
      });
      gsap.to(shapes, { strokeDashoffset: 0, ease: 'none', scrollTrigger: st });
      const inner = el.querySelector('.doodles__in');
      gsap.to(inner, { rotation: 360, duration: 46 + i * 5, repeat: -1, ease: 'none' });
      gsap.to(inner, { y: 18, duration: 3.4 + (i % 4), repeat: -1, yoyo: true, ease: 'sine.inOut' });
    } else {
      shapes.forEach(sh => { sh.style.strokeDashoffset = '0'; });
      gsap.set(el, { opacity: .7 });
    }
  });

  document.body.appendChild(doodleLayer);
  ScrollTrigger.refresh();
}

DOODLE_TOGGLE.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  DOODLE_TOGGLE.querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x === b));
  buildDoodles(b.dataset.v);
});

const params = new URLSearchParams(location.search);
try { buildDoodles(params.get('doodle') || 'b'); } catch (err) { console.error('[doodles]', err); }
DOODLE_TOGGLE.querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x.dataset.v === (params.get('doodle') || 'b')));

/* ---------------- Hero parallax ---------------- */
if (!prefersReduced) {
  gsap.to('.hero__media img', {
    yPercent: -22, scale: .94, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero__content', {
    yPercent: 26, opacity: .3, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}

/* ---------------- Параллакс от курсора / касания (мышь вправо → слой влево) ---------------- */
if (!prefersReduced) {
  const mouseLayers = [
    { sel: '.hero__media img', x: 64, y: 34 },
    { sel: '.hero__content', x: -30, y: -18 },
    { sel: '.hero__scroll', x: -26, y: 0 },
    { sel: '.section-title', x: -24, y: 0 },
    { sel: '.group__hero-img', x: 34, y: 18 },
    { sel: '.group__media img', x: 26, y: 14 },
    { sel: '.about__text', x: -16, y: 0 },
  ];
  const layers = mouseLayers
    .map(t => ({ ...t, els: gsap.utils.toArray(t.sel) }))
    .filter(t => t.els.length);

  let mx = 0, my = 0, cx = 0, cy = 0;
  const setFromPoint = (px, py) => {
    mx = (px / window.innerWidth - 0.5) * 2;
    my = (py / window.innerHeight - 0.5) * 2;
  };
  if (!isTouch) {
    document.addEventListener('mousemove', e => setFromPoint(e.clientX, e.clientY), { passive: true });
  } else {
    document.addEventListener('touchmove', e => {
      const t = e.touches[0];
      if (t) setFromPoint(t.clientX, t.clientY);
    }, { passive: true });
    document.addEventListener('touchstart', e => {
      const t = e.touches[0];
      if (t) setFromPoint(t.clientX, t.clientY);
    }, { passive: true });
  }

  gsap.ticker.add(() => {
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;
    if (Math.abs(cx) < 0.001 && Math.abs(cy) < 0.001) return;
    layers.forEach(t => {
      t.els.forEach(el => {
        if (!el.isConnected) return;
        gsap.set(el, { x: -cx * t.x, y: -cy * t.y });
      });
    });
  });
}

/* ---------------- Параллакс обложек групп и карточек ---------------- */
if (!prefersReduced) {
  gsap.utils.toArray('.group__media img').forEach(img => {
    gsap.fromTo(img, { yPercent: -14 }, {
      yPercent: 14, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
  gsap.utils.toArray('.card__media img').forEach(img => {
    gsap.fromTo(img, { yPercent: -7 }, {
      yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
}

/* ---------------- Fisheye-сетка карточек (как в рефе) ---------------- */
if (!prefersReduced) {
  const fisheyeCards = gsap.utils.toArray('.card');
  let fisheyeQueued = false;

  function applyFisheye() {
    fisheyeQueued = false;
    const vw = window.innerWidth, vh = window.innerHeight;
    const cx = vw / 2, cy = vh / 2;

    fisheyeCards.forEach(card => {
      const r = card.getBoundingClientRect();
      if (r.bottom < -140 || r.top > vh + 140) {
        gsap.set(card, { rotationX: 0, rotationY: 0, scale: 1, transformPerspective: 1100 });
        return;
      }
      const dx = (r.left + r.width / 2 - cx) / (vw / 2);
      const dy = (r.top + r.height / 2 - cy) / (vh / 2);
      const dist = Math.min(1, Math.hypot(dx, dy));
      gsap.set(card, {
        rotationX: dy * 13,
        rotationY: -dx * 13,
        scale: 1 + (1 - dist) * 0.07,
        transformPerspective: 1100,
      });
    });
  }

  function queueFisheye() {
    if (fisheyeQueued) return;
    fisheyeQueued = true;
    requestAnimationFrame(applyFisheye);
  }

  addEventListener('scroll', queueFisheye, { passive: true });
  addEventListener('resize', queueFisheye);
  ScrollTrigger.addEventListener('refresh', queueFisheye);
  queueFisheye();
}

/* ---------------- Manifesto: word reveal ---------------- */
const mt = document.getElementById('manifestText');
if (mt && !prefersReduced) {
  const words = mt.textContent.trim().split(/\s+/);
  mt.innerHTML = words.map(w => `<span class="w">${w}</span>`).join(' ');
  gsap.to('.about__text .w', {
    opacity: 1, stagger: .03, ease: 'none',
    scrollTrigger: { trigger: mt, start: 'top 78%', end: 'bottom 55%', scrub: 1 },
  });
}

/* ---------------- Cursor ---------------- */
if (!isTouch && !prefersReduced) {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const ringPos = { ...pos };

  window.addEventListener('mousemove', e => {
    pos.x = e.clientX; pos.y = e.clientY;
    gsap.set(dot, { x: pos.x, y: pos.y });
  });
  gsap.ticker.add(() => {
    ringPos.x += (pos.x - ringPos.x) * 0.16;
    ringPos.y += (pos.y - ringPos.y) * 0.16;
    gsap.set(ring, { x: ringPos.x, y: ringPos.y });
  });
  document.querySelectorAll('a, button, .exp-row, .card').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  });
}

/* ---------------- Misc ---------------- */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------------- Лайтбокс (трейлер) ---------------- */
const lightbox = document.getElementById('lightbox');
const lightboxVideo = document.getElementById('lightboxVideo');
const lightboxCap = document.getElementById('lightboxCap');
const lightboxClose = document.getElementById('lightboxClose');

/* ---------------- Project modal: открытие по клику на карточку ---------------- */
document.querySelectorAll('.card').forEach(card => {
  const key = Object.keys(PROJECTS).find(k => card.querySelector(`[data-i18n="card.${k}.title"]`));
  if (!key) return;
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.style.cursor = 'pointer';
  card.addEventListener('click', () => openProject(key));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(key); }
  });
});

/* ---------------- Закрытие модалки ---------------- */
document.querySelectorAll('[data-pm-close]').forEach(el => el.addEventListener('click', closeProject));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeProject(); });

function openLightbox(src, poster, caption) {
  if (!lightbox || !src) return;
  lightboxVideo.src = src;
  if (poster) lightboxVideo.poster = poster;
  lightboxCap.textContent = caption || '';
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  const s = getSession();
  lightboxVideo.play().catch(() => {});
}
function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  try { lightboxVideo.pause(); } catch (e) {}
  lightboxVideo.removeAttribute('src');
  lightboxVideo.load();
}
document.querySelectorAll('.card--video').forEach(card => {
  card.addEventListener('click', () => openLightbox(card.dataset.video, card.dataset.poster, card.dataset.caption));
});
if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

/* ---------------- Меню ---------------- */
const menu = document.getElementById('menu');
const navBurger = document.getElementById('navBurger');
function closeMenu() {
  if (!menu) return;
  menu.classList.remove('is-open');
  menu.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
}
if (navBurger && menu) {
  navBurger.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('is-locked', open);
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
}

/* ---------------- Поиск по сайту ---------------- */
const search = document.getElementById('search');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const searchClose = document.getElementById('searchClose');
const navSearch = document.getElementById('navSearch');
let searchIndex = null;

function buildSearchIndex() {
  const items = [];
  document.querySelectorAll('section[id]').forEach(sec => {
    const title = sec.querySelector('.section-title, .hero__title');
    if (!title) return;
    items.push({ title: title.textContent.trim(), href: '#' + sec.id, type: 'раздел' });
  });
  document.querySelectorAll('.card').forEach((card, i) => {
    const t = card.querySelector('.card__title');
    if (!t) return;
    card.id = card.id || ('card-' + i);
    items.push({ title: t.textContent.trim(), href: '#' + card.id, type: 'работа' });
  });
  return items;
}
function runSearch(q) {
  if (!searchResults) return;
  q = (q || '').trim().toLowerCase();
  if (!searchIndex) searchIndex = buildSearchIndex();
  if (!q) { searchResults.innerHTML = ''; return; }
  const found = searchIndex.filter(i => i.title.toLowerCase().includes(q)).slice(0, 24);
  searchResults.innerHTML = found.length
    ? found.map(i => `<a href="${i.href}" data-scroll>${i.title}<small>${i.type}</small></a>`).join('')
    : `<div class="search__empty">${t('search.empty')}</div>`;
  searchResults.querySelectorAll('a').forEach(a => a.addEventListener('click', closeSearch));
}
function openSearch() {
  if (!search) return;
  search.classList.add('is-open');
  search.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  setTimeout(() => { if (searchInput) searchInput.focus(); }, 60);
}
function closeSearch() {
  if (!search) return;
  search.classList.remove('is-open');
  search.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
}
if (navSearch) navSearch.addEventListener('click', openSearch);
if (searchClose) searchClose.addEventListener('click', closeSearch);
if (searchInput) searchInput.addEventListener('input', e => runSearch(e.target.value));
if (search) search.addEventListener('click', e => { if (e.target === search) closeSearch(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeSearch(); closeMenu(); closeLightbox(); }
});

/* ---------------- Применяем сохранённый язык ---------------- */
setLang(currentLang);
