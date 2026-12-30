/**
 * Lean, scroll-safe motion helpers (zero root style invalidation during scroll,
 * all no-ops under prefers-reduced-motion):
 *
 *  1. Hero skyline parallax: updates ONLY `.hero__skyline` directly via transform
 *     and stops completely once scrolled past the hero banner.
 *  2. One-shot reveal-on-scroll for `.reveal` elements (no continuous scroll-linked
 *     timeline jank when scrolling up/down).
 *  3. Pauses hero SVG animations the moment the hero leaves the viewport (`is-scene-off`).
 *  4. Numbers tagged `data-count` count up once when revealed.
 *  5. Pauses pointer-driven effects (sky drift & card spotlight) during active wheel
 *     scrolling so cards sliding under a stationary cursor never trigger repaints.
 *  6. Active section tracking for `[data-toc]`.
 */
const calm = matchMedia('(prefers-reduced-motion: reduce)');

document.documentElement.classList.add('js');

const scene = document.querySelector<HTMLElement>('[data-scene]');
const skylineEl = scene?.querySelector<HTMLElement>('.hero__skyline') ?? null;

/* Track active scrolling so pointermove handlers stay completely silent while
   the page is moving under the cursor. */
let isScrolling = false;
let scrollIdleTimer = 0;

if (!calm.matches) {
  let scrollRaf = 0;
  let sceneBottom = scene ? scene.offsetTop + scene.offsetHeight + 120 : 0;

  if (scene && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      sceneBottom = scene.offsetTop + scene.offsetHeight + 120;
    }).observe(scene);
  }

  const onScrollFrame = () => {
    scrollRaf = 0;
    const pastHero = scene ? window.scrollY > sceneBottom : false;
    if (scene) document.documentElement.classList.toggle('is-scene-off', pastHero);
    if (skylineEl && !pastHero) {
      skylineEl.style.transform = `translate3d(0, ${(window.scrollY * 0.05).toFixed(1)}px, 0)`;
    }
  };

  addEventListener(
    'scroll',
    () => {
      isScrolling = true;
      clearTimeout(scrollIdleTimer);
      scrollIdleTimer = window.setTimeout(() => {
        isScrolling = false;
      }, 120);

      if (scene && !scrollRaf) {
        scrollRaf = requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true },
  );
}

/* Pause hero SVG animations once the banner leaves the viewport. */
if (scene && !calm.matches && 'IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => {
      document.documentElement.classList.toggle('is-scene-off', !entry!.isIntersecting);
    },
    { rootMargin: '80px 0px' },
  ).observe(scene);
}

/* Subtle damped mouse drift on the sky layer ONLY (direct transform on .layer-sky,
   zero CSS variable writes on the hero ancestor, paused during scroll). */
const skyLayer = scene?.querySelector<SVGGElement>('.layer-sky') ?? null;
if (scene && skyLayer && !calm.matches && matchMedia('(pointer: fine)').matches) {
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let raf = 0;

  const step = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    skyLayer.style.transform = `translate3d(${(cx * -4).toFixed(2)}px, ${(cy * -2).toFixed(2)}px, 0)`;
    if (Math.abs(tx - cx) > 0.004 || Math.abs(ty - cy) > 0.004) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
    }
  };

  scene.addEventListener(
    'pointermove',
    (e) => {
      if (isScrolling) return;
      const r = scene.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(step);
    },
    { passive: true },
  );

  scene.addEventListener('pointerleave', () => {
    tx = 0;
    ty = 0;
    if (!raf) raf = requestAnimationFrame(step);
  });
}

/* Interactive skyline landmark HUD */
const skyWrap = document.querySelector<HTMLElement>('[data-skyline-wrap]');
const hud = document.getElementById('landmark-hud');

if (skyWrap && hud) {
  const hudName = hud.querySelector<HTMLElement>('.landmark-hud__name');
  const hudMeta = hud.querySelector<HTMLElement>('.landmark-hud__meta');
  let hideTimer = 0;

  const showLandmark = (el: Element) => {
    const name = el.getAttribute('data-landmark');
    if (!name || !hudName || !hudMeta) return;
    clearTimeout(hideTimer);
    const wrapBox = skyWrap.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const x = Math.min(Math.max(box.left + box.width / 2 - wrapBox.left, 110), wrapBox.width - 110);
    const y = Math.max(box.top - wrapBox.top + 8, 46);
    const color = el.getAttribute('data-color') || '--sp-glow';

    hudName.textContent = name;
    hudMeta.textContent = el.getAttribute('data-meta') || '';
    hud.style.setProperty('--hud-x', `${x.toFixed(0)}px`);
    hud.style.setProperty('--hud-y', `${y.toFixed(0)}px`);
    hud.style.setProperty('--hud-color', `var(${color})`);
    hud.hidden = false;
    requestAnimationFrame(() => hud.classList.add('is-open'));
  };

  const hideLandmark = () => {
    hud.classList.remove('is-open');
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (!hud.classList.contains('is-open')) hud.hidden = true;
    }, 200);
  };

  skyWrap.addEventListener('pointerover', (e) => {
    if (isScrolling) return;
    const lm = (e.target as Element | null)?.closest('[data-landmark]');
    if (lm) showLandmark(lm);
  });

  skyWrap.addEventListener('pointerout', (e) => {
    const from = (e.target as Element | null)?.closest('[data-landmark]');
    const to = (e.relatedTarget as Element | null)?.closest('[data-landmark]');
    if (from && from !== to) hideLandmark();
  });

  skyWrap.addEventListener('click', (e) => {
    const lm = (e.target as Element | null)?.closest('[data-landmark]');
    if (lm) showLandmark(lm);
    else hideLandmark();
  });

  document.addEventListener('sp:flavor', hideLandmark);
}

/* Cursor spotlight on interactive cards — completely silent while scrolling. */
if (!calm.matches && matchMedia('(pointer: fine)').matches) {
  const CARD_SEL = '.fact, .home-port__link, .port, .color, .flavor-card, .flavor-note, .repos li';
  let activeCard: HTMLElement | null = null;
  let spotRaf = 0;
  let mx = 0;
  let my = 0;

  document.addEventListener(
    'pointermove',
    (e) => {
      if (isScrolling) return;
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(CARD_SEL) ?? null;
      if (!card) return;
      activeCard = card;
      mx = e.clientX;
      my = e.clientY;
      if (spotRaf) return;
      spotRaf = requestAnimationFrame(() => {
        spotRaf = 0;
        if (!activeCard || isScrolling) return;
        const r = activeCard.getBoundingClientRect();
        activeCard.style.setProperty('--spot-x', `${(mx - r.left).toFixed(1)}px`);
        activeCard.style.setProperty('--spot-y', `${(my - r.top).toFixed(1)}px`);
      });
    },
    { passive: true },
  );
}

/* One-shot counter animation for [data-count] stats. */
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || target <= 0) return;
  const duration = 620 + Math.min(target, 60) * 6;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  el.textContent = '0';
  requestAnimationFrame(step);
}

/* Section spy for [data-toc] on doc pages (/spec, /contribute). */
const toc = document.querySelector<HTMLElement>('[data-toc]');

if (toc && 'IntersectionObserver' in window) {
  const pairs = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
    .map((a) => {
      const heading = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      return heading ? { a, area: (heading.closest('section') ?? heading) as Element } : null;
    })
    .filter((p): p is { a: HTMLAnchorElement; area: Element } => p !== null);
  const visible = new Set<Element>();

  const mark = () => {
    const current = pairs.find((p) => visible.has(p.area));
    if (!current) return;
    for (const { a } of pairs) {
      if (a === current.a) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  };

  const spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      mark();
    },
    { rootMargin: '-20% 0px -60% 0px' },
  );
  pairs.forEach((p) => spy.observe(p.area));
}

/* One-shot reveal observer: every `.reveal` enters smoothly once and stays
   settled — zero ongoing scroll-linked timeline cost. */
const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));

if (targets.length) {
  if (calm.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          entry.target.querySelectorAll<HTMLElement>('[data-count]').forEach(countUp);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '60px 0px -4% 0px', threshold: 0.01 },
    );
    targets.forEach((el) => io.observe(el));
  }
}
