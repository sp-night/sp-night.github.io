/**
 * Shared vector master for the inline brand, exported logos and app icons.
 * Geometry uses a 64-unit grid depicting Pico do Jaraguá, its iconic red-and-white
 * TV lattice tower + upper broadcast gallery + crimson aviation beacon, Mirante
 * house, and Pico do Papagaio.
 *
 * Colors come from the active palette or CSS custom properties.
 * `compact = true` switches to bolder tower geometry that stays razor-sharp at
 * 16px–32px favicon and navbar sizes.
 * `flavorId` accepts 'noite' | 'garoa' | 'jaragua' (for static exports) or 'live'
 * (for inline Logo.astro, using [data-f] layers so the mark shifts live).
 */
export function markBody(colors, id = 'mark', compact = false, flavorId = 'noite') {
  const c = colors;
  const glow = c.glow ?? c.sodio;
  const isLive = flavorId === 'live';
  const isGaroa = flavorId === 'garoa';
  const isJaragua = flavorId === 'jaragua';

  const skyBot = isJaragua ? (c.gramado ?? c.concreto) : isGaroa ? (c.vidro ?? c.concreto) : c.concreto;
  const haloOp = isGaroa ? '.42' : isJaragua ? '.48' : '.68';

  const starsLayer = (attr = '') => `<g${attr} fill="${c.fg_vivo}">
    <circle cx="10.5" cy="12" r=".85" opacity=".75"/>
    <circle cx="17" cy="19.5" r=".55" opacity=".5"/>
    <circle cx="43.5" cy="18" r=".65" fill="${c.sereno}" opacity=".75"/>
    <circle cx="52.5" cy="13" r=".95" opacity=".82"/>
    <circle cx="56" cy="23.5" r=".55" opacity=".55"/>
  </g>`;

  const garoaLayer = (attr = '') => `<g${attr} stroke="${c.sereno}" stroke-width=".7" stroke-linecap="round" opacity=".3">
    <line x1="12" y1="8" x2="9.5" y2="17"/>
    <line x1="21" y1="11" x2="19" y2="18.5"/>
    <line x1="42" y1="9" x2="39.5" y2="19"/>
    <line x1="53" y1="12" x2="50.5" y2="22"/>
    <line x1="48" y1="22" x2="46" y2="29"/>
  </g>`;

  const noiteValley = (attr = '') => `<g${attr} opacity=".85">
    <rect x="7" y="57.8" width="5.2" height="1.2" rx=".6" fill="${c.sodio}"/>
    <rect x="14.5" y="59.2" width="2.8" height="1.2" rx=".6" fill="${c.taxi}"/>
    <rect x="21" y="56.8" width="2.4" height="1.2" rx=".6" fill="${c.estaiada}"/>
    <rect x="41" y="58.6" width="3.8" height="1.2" rx=".6" fill="${c.sodio}"/>
    <rect x="48" y="57" width="5.6" height="1.2" rx=".6" fill="${c.sodio}"/>
    <rect x="55.5" y="59.2" width="2.4" height="1.2" rx=".6" fill="${c.estaiada}"/>
  </g>`;

  const garoaValley = (attr = '') => `<g${attr} opacity=".82">
    <rect x="7" y="57.8" width="5.2" height="1.2" rx=".6" fill="${c.sereno}"/>
    <rect x="14.5" y="59.2" width="2.8" height="1.2" rx=".6" fill="${c.estaiada}"/>
    <rect x="21" y="56.8" width="2.4" height="1.2" rx=".6" fill="${c.estaiada}"/>
    <rect x="41" y="58.6" width="3.8" height="1.2" rx=".6" fill="${c.sereno}"/>
    <rect x="48" y="57" width="5.6" height="1.2" rx=".6" fill="${c.sodio}"/>
    <rect x="55.5" y="59.2" width="2.4" height="1.2" rx=".6" fill="${c.estaiada}"/>
  </g>`;

  const jaraguaValley = (attr = '') => `<g${attr}>
    <circle cx="14" cy="48.5" r=".95" fill="${c.ibira}" opacity=".85"/>
    <circle cx="38" cy="51" r=".85" fill="${c.ibira}" opacity=".75"/>
    <circle cx="52" cy="49.5" r=".9" fill="${c.ibira}" opacity=".8"/>
    <rect x="8" y="58" width="5" height="1.1" rx=".55" fill="${c.sodio}" opacity=".75"/>
    <rect x="16" y="59.2" width="3" height="1.1" rx=".55" fill="${c.taxi}" opacity=".65"/>
    <rect x="46" y="58.2" width="6" height="1.1" rx=".55" fill="${c.sodio}" opacity=".75"/>
  </g>`;

  const skyDetails = compact
    ? ''
    : isLive
      ? `${starsLayer(' data-f="noite"')}${garoaLayer(' data-f="garoa"')}${starsLayer(' data-f="jaragua"')}`
      : isGaroa
        ? garoaLayer()
        : starsLayer();

  const valleyDetails = compact
    ? ''
    : isLive
      ? `${noiteValley(' data-f="noite"')}${garoaValley(' data-f="garoa"')}${jaraguaValley(' data-f="jaragua"')}`
      : isJaragua
        ? jaraguaValley()
        : isGaroa
          ? garoaValley()
          : noiteValley();

  const tower = compact
    ? `<polygon points="21.5,38 24.4,14.5 27.6,14.5 30.5,38" fill="${c.fg_vivo}"/>
    <polygon points="24.0,17.2 28.0,17.2 28.4,20.8 23.6,20.8" fill="${c.brasa}"/>
    <polygon points="23.1,24.4 28.9,24.4 29.4,28.4 22.6,28.4" fill="${c.brasa}"/>
    <polygon points="22.1,31.8 29.9,31.8 30.3,35.6 21.7,35.6" fill="${c.brasa}"/>
    <line x1="23.2" y1="15.2" x2="28.8" y2="15.2" stroke="${c.fg_vivo}" stroke-width="1.6" stroke-linecap="round"/>
    <line x1="26" y1="14.5" x2="26" y2="9" stroke="${c.fg_vivo}" stroke-width="1.7" stroke-linecap="round"/>`
    : `<polygon points="21.2,37.8 24.6,15 27.4,15 30.8,37.8" fill="${c.vao}" opacity=".62"/>
    <line x1="24.4" y1="17.2" x2="27.6" y2="17.2" stroke="${c.brasa}" stroke-width="2.1"/>
    <line x1="23.9" y1="20.4" x2="28.1" y2="20.4" stroke="${c.fg_vivo}" stroke-width="1.85"/>
    <line x1="23.4" y1="23.8" x2="28.6" y2="23.8" stroke="${c.brasa}" stroke-width="2.1"/>
    <line x1="22.8" y1="27.2" x2="29.2" y2="27.2" stroke="${c.fg_vivo}" stroke-width="1.85"/>
    <line x1="22.2" y1="30.8" x2="29.8" y2="30.8" stroke="${c.brasa}" stroke-width="2.1"/>
    <line x1="21.7" y1="34.2" x2="30.3" y2="34.2" stroke="${c.fg_vivo}" stroke-width="1.8"/>
    <path d="M21.2 37.8 L24.6 15 H27.4 L30.8 37.8" fill="none" stroke="${c.fg_vivo}" stroke-width="1.25" stroke-linejoin="round"/>
    <path d="M24.4 17.2 L28.1 20.4 L23.4 23.8 L29.2 27.2 L22.2 30.8 L30.3 34.2" fill="none" stroke="${c.fg_dim}" stroke-width=".65" opacity=".75"/>
    <path d="M27.6 17.2 L23.9 20.4 L28.6 23.8 L22.8 27.2 L29.8 30.8 L21.7 34.2" fill="none" stroke="${c.fg_dim}" stroke-width=".65" opacity=".5"/>
    <rect x="22.7" y="13.8" width="6.6" height="1.9" rx=".6" fill="${c.fg_vivo}"/>
    <circle cx="23.1" cy="14.7" r=".7" fill="${c.brasa}"/>
    <circle cx="28.9" cy="14.7" r=".7" fill="${c.brasa}"/>
    <line x1="26" y1="13.8" x2="26" y2="8.2" stroke="${c.fg_vivo}" stroke-width="1.35" stroke-linecap="round"/>`;

  return `<defs>
    <clipPath id="${id}-clip"><rect width="64" height="64" rx="14"/></clipPath>
    <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${c.vao}"/>
      <stop offset=".58" stop-color="${c.laje}"/>
      <stop offset="1" stop-color="${skyBot}"/>
    </linearGradient>
    <radialGradient id="${id}-horizon" cx=".42" cy=".76" r=".72">
      <stop offset="0" stop-color="${glow}" stop-opacity="${haloOp}"/>
      <stop offset=".44" stop-color="${glow}" stop-opacity=".18"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-slope" x1="12" y1="34" x2="36" y2="62" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${c.concreto}"/>
      <stop offset=".52" stop-color="${c.laje}"/>
      <stop offset="1" stop-color="${c.vao}"/>
    </linearGradient>
    <linearGradient id="${id}-rim" x1="6" y1="42" x2="60" y2="48" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${glow}" stop-opacity=".2"/>
      <stop offset=".35" stop-color="${glow}" stop-opacity=".92"/>
      <stop offset=".68" stop-color="${isGaroa ? c.estaiada : c.taxi}" stop-opacity=".48"/>
      <stop offset="1" stop-color="${glow}" stop-opacity=".15"/>
    </linearGradient>
    <radialGradient id="${id}-beacon" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="${c.brasa}" stop-opacity=".9"/>
      <stop offset=".45" stop-color="${c.brasa}" stop-opacity=".3"/>
      <stop offset="1" stop-color="${c.brasa}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <g clip-path="url(#${id}-clip)">
    <rect width="64" height="64" fill="url(#${id}-sky)"/>
    <rect width="64" height="64" fill="url(#${id}-horizon)"/>
    ${skyDetails}
    <path d="M-2 50 C10 47 18 42.5 29 44.5 C39 46.2 48 39 66 43 V64 H-2 Z" fill="${c.concreto}" opacity=".45"/>
    <path d="M47.3 43 L48.5 31.2 L49.7 43" fill="none" stroke="${c.fg_dim}" stroke-width="${compact ? 1.15 : .95}" stroke-linejoin="round" opacity=".85"/>
    ${compact ? '' : `<line x1="47.9" y1="36.2" x2="49.1" y2="36.2" stroke="${c.brasa}" stroke-width="1"/>
    <line x1="47.6" y1="39.2" x2="49.4" y2="39.2" stroke="${c.fg_vivo}" stroke-width=".9"/>`}
    <circle cx="48.5" cy="30.6" r="${compact ? 1.25 : 1.1}" fill="${c.brasa}"/>
    ${tower}
    <circle cx="26" cy="${compact ? 8.8 : 8.2}" r="${compact ? 6.5 : 7.5}" fill="url(#${id}-beacon)"/>
    <circle cx="26" cy="${compact ? 8.8 : 8.2}" r="${compact ? 2.2 : 1.9}" fill="${c.brasa}"/>
    <circle cx="26" cy="${compact ? 8.8 : 8.2}" r=".8" fill="${c.fg_vivo}"/>
    <path d="M-2 57 C6 51.5 14 41.5 20.5 36.8 C23.6 34.5 28.4 34.5 31.6 36.8 C36.2 40.2 39.2 45 43.2 43.8 C46 42.9 47.4 40.3 50.2 40.6 C54 41 59 46.2 66 51.5 V64 H-2 Z" fill="url(#${id}-slope)"/>
    <path d="M26 35.3 C28.6 35.4 30.8 36.6 32.8 38.4 C36.8 42 39.5 45.4 43.2 44 C46.2 43 47.8 40.6 50.2 40.8 C54 41.2 59 46.2 66 51.5 V64 H19 C22 54 24.4 43.5 26 35.3 Z" fill="${c.vao}" opacity=".88"/>
    ${compact ? '' : `<rect x="30.2" y="34.8" width="4.6" height="2.4" rx=".5" fill="${c.concreto}" stroke="${c.fg_dim}" stroke-width=".35" stroke-opacity=".4"/>
    <rect x="31.2" y="35.6" width="1.2" height=".9" fill="${c.taxi}"/>
    <rect x="33.0" y="35.6" width=".9" height=".9" fill="${c.sodio}" opacity=".8"/>`}
    <path d="M2 54.2 C9 49.2 15.6 40.4 20.5 36.8 C23.6 34.5 28.4 34.5 31.6 36.8 C36.2 40.2 39.2 45 43.2 43.8 C46 42.9 47.4 40.3 50.2 40.6 C54 41 58.8 45.8 63 49.5" fill="none" stroke="url(#${id}-rim)" stroke-width="${compact ? 1.45 : 1.15}" stroke-linecap="round"/>
    ${valleyDetails}
    <rect x=".65" y=".65" width="62.7" height="62.7" rx="13.35" fill="none" stroke="${glow}" stroke-opacity=".22" stroke-width="1.1"/>
  </g>`.replace(/^[ \t]+$/gm, '');
}

export function markSvg(flavor, size = 64, compact = false, flavorId = 'noite', glowColor) {
  const colors = glowColor ? { ...flavor.colors, glow: glowColor } : flavor.colors;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="SP Night — Pico do Jaraguá at dusk">${markBody(colors, 'mark', compact, flavorId)}</svg>`;
}
