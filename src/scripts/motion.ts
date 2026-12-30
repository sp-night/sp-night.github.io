/**
 * Small motion helpers, all no-ops when the visitor asks for less motion.
 *
 *  1. `--sp-scroll` on <html>, updated on a rAF tick — used for the hero
 *     parallax without a scroll handler doing layout work.
 *  2. Reveal-on-scroll for anything tagged `.reveal`.
 *  3. The hero scene stops animating once it is off screen.
 *  4. Numbers tagged `data-count` count up when they are revealed.
 *  5. A page index tagged `data-toc` marks the section being read.
 */
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Marks that JS is live, so `.reveal` only hides content we can bring back.
document.documentElement.classList.add('js');

if (!calm.matches) {
  let ticking = false;

  const update = () => {
    document.documentElement.style.setProperty('--sp-scroll', String(window.scrollY));
    ticking = false;
  };

  addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    },
    { passive: true },
  );
  update();
}

/*
 * The skyline runs a few dozen infinite animations — beacons, rain, the wheel,
 * the plane — and they kept running while the reader was down in the footer.
 * `html.is-scene-off` pauses them all (global.css) from the moment the hero
 * leaves the viewport until it comes back.
 */
const scene = document.querySelector<HTMLElement>('[data-scene]');

if (scene && !calm.matches && 'IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => {
      document.documentElement.classList.toggle('is-scene-off', !entry!.isIntersecting);
    },
    { rootMargin: '80px 0px' },
  ).observe(scene);
}

/*
 * Subtle damped mouse parallax across the hero diorama — fine pointer only,
 * zero effect under prefers-reduced-motion or while the hero is off screen.
 */
if (scene && !calm.matches && matchMedia('(pointer: fine)').matches) {
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let raf = 0;

  const step = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    scene.style.setProperty('--sp-mx', cx.toFixed(4));
    scene.style.setProperty('--sp-my', cy.toFixed(4));
    if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
    }
  };

  scene.addEventListener(
    'pointermove',
    (e) => {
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

/*
 * Interactive skyline landmark HUD: hovering or clicking any landmark in the
 * hero SVG opens a floating glass card with its name and SP Night colour link.
 */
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

/*
 * Lightweight cursor spotlight on interactive cards: only updates the single
 * card currently under the pointer (zero idle cost).
 */
if (!calm.matches && matchMedia('(pointer: fine)').matches) {
  const CARD_SEL = '.fact, .home-port__link, .port, .color, .flavor-card, .flavor-note, .repos li';
  let activeCard: HTMLElement | null = null;
  let spotRaf = 0;
  let mx = 0;
  let my = 0;

  document.addEventListener(
    'pointermove',
    (e) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(CARD_SEL) ?? null;
      if (!card) return;
      activeCard = card;
      mx = e.clientX;
      my = e.clientY;
      if (spotRaf) return;
      spotRaf = requestAnimationFrame(() => {
        spotRaf = 0;
        if (!activeCard) return;
        const r = activeCard.getBoundingClientRect();
        activeCard.style.setProperty('--spot-x', `${(mx - r.left).toFixed(1)}px`);
        activeCard.style.setProperty('--spot-y', `${(my - r.top).toFixed(1)}px`);
      });
    },
    { passive: true },
  );
}

/*
 * The markup carries the final number, so without JS — or under reduced
 * motion, where this is never called — the fact is simply stated. The count
 * only starts once the card is revealed, while it is still fading in, so the
 * reset to zero is never seen.
 */
function countUp(el: HTMLElement) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || target <= 0) return;
  const duration = 700 + Math.min(target, 60) * 8;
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

/*
 * The index marks the last section whose heading has passed the top third of
 * the screen. Runs regardless of reduced motion: it moves nothing, it only
 * says where you are.
 */
const toc = document.querySelector<HTMLElement>('[data-toc]');

if (toc && 'IntersectionObserver' in window) {
  // The ids sit on the headings; the section around each one is what is read.
  const pairs = Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
    .map((a) => {
      const heading = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      return heading ? { a, area: (heading.closest('section') ?? heading) as Element } : null;
    })
    .filter((p): p is { a: HTMLAnchorElement; area: Element } => p !== null);
  const visible = new Set<Element>();

  const mark = () => {
    const current = pairs.find((p) => visible.has(p.area));
    if (!current) return; // between sections: keep the last one lit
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

/* Where CSS drives the reveal from scroll (global.css), the observer is only
   needed for what CSS cannot do — the counters. */
const scrollDriven = CSS.supports('animation-timeline: view()');
const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal')).filter(
  (el) => !scrollDriven || el.querySelector('[data-count]') !== null,
);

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
      { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
    );
    targets.forEach((el) => io.observe(el));
  }
}
