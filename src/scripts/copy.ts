/**
 * Click-to-copy for color cards and code blocks.
 *
 * Color swatches resolve the live value of a CSS custom property and format it
 * according to `html[data-color-format]` (hex | rgb | hsl | oklch | css), so
 * every copied value always matches the active flavour and format.
 */
const live = document.getElementById('copy-status');
const toast = document.getElementById('copy-toast');
const toastDot = toast?.querySelector<HTMLElement>('.copy-toast__dot');
const toastText = toast?.querySelector<HTMLElement>('.copy-toast__text');
let toastTimer = 0;

/** An open modal dialog covers the page and makes it inert, so both follow it in. */
function follow(el: HTMLElement) {
  const host = el.closest<HTMLElement>('dialog[open]') ?? document.body;
  for (const node of [live, toast]) if (node && node.parentElement !== host) host.append(node);
}

function announce(text: string) {
  if (live) live.textContent = text;
}

function showToast(text: string, color?: string) {
  if (!toast || !toastText) return;
  toastText.textContent = text;
  if (toastDot) {
    if (color) {
      toastDot.style.background = color;
      toastDot.style.boxShadow = `0 0 10px ${color}`;
      toastDot.hidden = false;
    } else {
      toastDot.hidden = true;
    }
  }
  toast.classList.add('is-open');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-open'), 1700);
}

export function formatHex(hex: string, prop: string, format: string): string {
  if (format === 'css') return `var(${prop})`;
  const h = hex.trim().replace('#', '');
  if (h.length !== 6) return hex.trim();
  if (format === 'hex' || !format) return `#${h.toLowerCase()}`;

  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);

  if (format === 'rgb') return `rgb(${r}, ${g}, ${b})`;

  if (format === 'hsl') {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    const l = (max + min) / 2;
    let hue = 0;
    let s = 0;
    if (d !== 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === rn) hue = ((gn - bn) / d) % 6;
      else if (max === gn) hue = (bn - rn) / d + 2;
      else hue = (rn - gn) / d + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }
    return `hsl(${hue.toFixed(1)} ${(s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%)`;
  }

  if (format === 'oklch') {
    const lin = (c: number) => {
      const n = c / 255;
      return n <= 0.04045 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    };
    const rl = lin(r);
    const gl = lin(g);
    const bl = lin(b);
    const l = Math.cbrt(0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl);
    const m = Math.cbrt(0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl);
    const s = Math.cbrt(0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    let H = (Math.atan2(B, A) * 180) / Math.PI;
    if (H < 0) H += 360;
    const C = Math.hypot(A, B);
    return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;
  }

  return `#${h.toLowerCase()}`;
}

async function copy(text: string, el: HTMLElement, label: string, color?: string) {
  follow(el);
  try {
    await navigator.clipboard.writeText(text);
    el.classList.add('is-copied');
    announce(`${label} copied`);
    showToast(`${label} copied`, color);
    setTimeout(() => el.classList.remove('is-copied'), 1200);
  } catch {
    announce('Copy failed — your browser blocked clipboard access');
  }
}

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;

  const swatch = target?.closest<HTMLElement>('[data-copy-var]');
  if (swatch) {
    const prop = swatch.dataset.copyVar!;
    const raw = getComputedStyle(document.documentElement).getPropertyValue(prop).trim();
    const key = prop.replace(/^--sp-/, '').replace(/-/g, '_');
    const fmt = document.documentElement.dataset.colorFormat || 'hex';
    if (raw) {
      const formatted = formatHex(raw, prop, fmt);
      void copy(formatted, swatch, `${key} · ${formatted}`, `var(${prop})`);
    }
    return;
  }

  const code = target?.closest<HTMLElement>('[data-copy-text]');
  if (code) void copy(code.dataset.copyText!, code, 'Snippet', 'var(--sp-ibira)');
});
