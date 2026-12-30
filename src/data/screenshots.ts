/**
 * Hybrid preview resolver for port pages and the /ports quick-install modal.
 *
 * If a real screenshot exists in `public/screenshots/<slug>-<flavor>.{webp,png,jpg}`
 * (or a flavour-agnostic `<slug>.{webp,png,jpg}`), the site renders it instead of
 * the generated SVG mock. Everything else falls back cleanly to `/previews/<slug>-<flavor>.svg`,
 * keeping contract sync from `sp-night/sp-night` completely zero-friction.
 */
import { existsSync } from 'node:fs';

const SCREENSHOTS_DIR = new URL('../../public/screenshots/', import.meta.url);
const EXTS = ['webp', 'png', 'jpg'] as const;

export interface PortMedia {
  src: string;
  isReal: boolean;
  /** What a caption may claim about the picture. */
  label: string;
}

/** Real windows, but arranged on a wallpaper rather than captured as one desktop. */
const ARRANGED = ['omarchy'];
const real = (slug: string) => (ARRANGED.includes(slug) ? 'Real windows, arranged' : 'Real screenshot');
/* The generated drawing ends in a strip of swatches no app has: without a
   screenshot, show the window alone. */
const WINDOW_ONLY = '#svgView(viewBox(0,0,840,368))';

export function portMedia(slug: string, flavorId: string): PortMedia {
  for (const ext of EXTS) {
    if (existsSync(new URL(`${slug}-${flavorId}.${ext}`, SCREENSHOTS_DIR))) {
      return { src: `/screenshots/${slug}-${flavorId}.${ext}`, isReal: true, label: real(slug) };
    }
  }
  for (const ext of EXTS) {
    if (existsSync(new URL(`${slug}.${ext}`, SCREENSHOTS_DIR))) {
      return { src: `/screenshots/${slug}.${ext}`, isReal: true, label: real(slug) };
    }
  }
  return { src: `/previews/${slug}-${flavorId}.svg${WINDOW_ONLY}`, isReal: false, label: 'Live palette preview' };
}

export function hasRealScreenshot(slug: string, flavorIds: string[]): boolean {
  return flavorIds.some((id) => portMedia(slug, id).isReal);
}
