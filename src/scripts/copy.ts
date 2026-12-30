/**
 * Click-to-copy for colour cards and code blocks.
 *
 * Colour cards resolve the live value of a CSS custom property, so the copied
 * hex always matches the flavour currently shown.
 */
const live = document.getElementById('copy-status');
const toast = document.getElementById('copy-toast');
const toastDot = toast?.querySelector<HTMLElement>('.copy-toast__dot');
const toastText = toast?.querySelector<HTMLElement>('.copy-toast__text');
let toastTimer = 0;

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

async function copy(text: string, el: HTMLElement, label: string, color?: string) {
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
    const value = getComputedStyle(document.documentElement).getPropertyValue(prop).trim();
    const key = prop.replace(/^--sp-/, '').replace(/-/g, '_');
    if (value) void copy(value, swatch, `${key} · ${value}`, `var(${prop})`);
    return;
  }

  const code = target?.closest<HTMLElement>('[data-copy-text]');
  if (code) void copy(code.dataset.copyText!, code, 'Snippet', 'var(--sp-ibira)');
});
