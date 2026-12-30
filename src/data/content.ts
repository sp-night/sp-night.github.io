/**
 * Editorial copy for the site — separate from src/data/palette.ts, which holds
 * color *data* only.
 *
 * Everything here is a human decision, not a derived value: the reason each
 * flavour exists, and the São Paulo referent behind each color name. Page
 * titles and ledes live in the pages themselves, next to the markup they
 * describe.
 */
import type { Preview } from './ports';

/** Flavour ids, spelled out here so this module has no runtime dependency on the palette. */
export type FlavorId = 'noite' | 'garoa' | 'jaragua';

/**
 * English rendering of the Portuguese `meaning` glosses in palette.json — the
 * São Paulo referent behind each color name.
 */
export const colorMeaningEn: Record<string, string> = {
  vao: 'the deepest recess — the free span under the MASP, a well of shadow',
  laje: 'the default surface — a concrete slab, the ground plane of everything',
  concreto: 'panels, cards and bars — exposed concrete',
  vidro: 'selection and elevation — glass reflecting the street',
  fiacao: 'borders and dividers — overhead wiring cutting across the sky',
  gramado: 'an added line in a diff — the lawn at Ibirapuera at night',
  faixa: 'a modified line in a diff — a worn crosswalk under the headlights',
  tijolo: 'a removed line in a diff — exposed brick in the dark',
  gramado_forte: 'the added words inside the line — the lawn under the floodlight',
  faixa_forte: 'the modified words inside the line, and the surface of a search hit',
  tijolo_forte: 'the removed words inside the line',
  fg_vivo: 'lit text — terminal bright white, bold text',
  fg: 'primary text',
  fg_dim: 'secondary text and comments',
  fg_muted: 'line numbers, hints and disabled text',
  brasa: 'red — the MASP, brake lights on Avenida Paulista',
  sodio: 'orange — the sodium street lamp that turns the whole city this color',
  taxi: 'yellow — traffic lights, taxis, a worn-out crosswalk',
  ibira: 'green — Ibirapuera park, a green light',
  estaiada: 'turquoise — the Ponte Estaiada lit above the Pinheiros river',
  sereno: 'cyan — the small hours’ damp air, a cold neon sign',
  marginal: 'blue — the Marginal expressway, the metro, the highway sign',
  temporal: 'purple — the sky right before the storm breaks',
  brasa_vivo: 'live ember — terminal bright red, bold text',
  taxi_vivo: 'lit taxi — terminal bright yellow',
  ibira_vivo: 'green light — terminal bright green',
  sereno_vivo: 'lit sign — terminal bright cyan',
  marginal_vivo: 'lit sign — terminal bright blue',
  temporal_vivo: 'lightning — terminal bright magenta',
};

export interface FlavorCopy {
  /** Editorial display name shown on the website (contract label stays intact for port files). */
  displayName: string;
  /** Short São Paulo place & time tagline for cards and switcher tooltips. */
  tagline: string;
  /** The story: where the name comes from, what it is trying to feel like. */
  story: { pt: string; en: string };
}

/**
 * The accent that names each flavour's scene: the sodium lamp over the city at
 * night, the drizzle's blue-grey, the forest on the peak. It is --sp-glow on
 * the site (state, and the hero's lit line), the second half of each dot in
 * the flavour switcher, and the lit line on the social cards — one decision,
 * read in three places.
 */
export const sceneAccent: Record<FlavorId, string> = {
  noite: 'sodio',
  garoa: 'sereno',
  jaragua: 'ibira',
};

/**
 * The headline on the home page, three lines with the middle one lit. One
 * per flavour, because the sentence describes the scene behind it: the
 * sodium lamp is the noite line, and it stops being true in the drizzle.
 */
export const heroLines: Record<FlavorId, [string, string, string]> = {
  noite: ['The sodium lamp', 'turns the whole city', 'this color.'],
  garoa: ['The drizzle', 'fades the whole city', 'to this grey.'],
  jaragua: ['From the summit,', 'the whole city', 'is a field of lights.'],
};

export const flavorCopy: Record<FlavorId, FlavorCopy> = {
  noite: {
    displayName: 'Noite Paulista',
    tagline: 'Centro & Av. Paulista · 3 a.m.',
    story: {
      pt: 'A cidade às 3h. O escuro azul-violeta do tokyodark, e o poste de sódio queimando quente por cima.',
      en: 'The city at 3 a.m. A blue-violet dark, with the sodium street lamp burning warm on top of it.',
    },
  },

  garoa: {
    displayName: 'Garoa',
    tagline: 'Marginal Pinheiros & Villa-Lobos',
    story: {
      pt: 'A mesma janela, vista através do chuvisco. Cinza chapado — a garoa não esfria a cidade, ela desbota.',
      en: 'The same window, seen through the drizzle. Flat grey — the garoa does not cool the city down, it fades it out.',
    },
  },

  jaragua: {
    displayName: 'Pico do Jaraguá',
    tagline: '1,135 m · Mata Atlântica Summit',
    story: {
      pt: 'A mesma noite, vista do ponto mais alto da cidade. Superfícies quase pretas, com a mata deixada para os acentos — e a torre vermelha e branca acesa no topo.',
      en: 'The same night, seen from the highest point in the city. Near-black surfaces, with the forest left to the accents — and the red-and-white tower lit at the summit.',
    },
  },
};

/**
 * The lede on each port group's page, keyed by the catalogue's group ids.
 *
 * Editorial, so it lives here rather than in the catalogue: the engine's
 * `groups` names a group, this says why its ports read the way they do. A
 * group the catalogue grows without a line here fails tests/site.test.ts
 * rather than rendering a page with no lede.
 */
export const groupLede: Record<string, string> = {
  terminal:
    'Four terminals, one theme. Each port is the same sixteen ANSI colors, cursor and selection, written in the file format its terminal reads — pick yours and the rest of the page follows.',
  editor:
    'The whole syntax tree, the editing modes, diagnostics and diffs — every scope the editor exposes, mapped onto the role layer rather than onto colors.',
  multiplexer:
    'Panes, tabs and the status line around them. The colors that say what each pane is doing come from the diagnostic roles, so they mean what they mean everywhere else.',
  shell:
    'Command-line tools that paint inside whatever terminal you run them in. They take the same accents the editor port gives the same things — a Go file is the same color in both.',
  desktop:
    'The whole desktop at once: window borders, the bar, the launcher, and every app that takes its colors from them. Where an app has a port of its own, the desktop uses that one.',
};

/** One line under every port preview: what the picture is, and why it can be trusted. */
export const screenshotCaption =
  'The app itself, running this theme on a demo project. Switch the flavour in the header to see the other two.';
export const arrangedCaption =
  'Real windows running this theme, arranged by hand on a wallpaper. Switch the flavour in the header to see the other two.';
export const previewCaption =
  'Synthetic: drawn from the palette itself, so it cannot drift from what you install. Switch the flavour in the header to redraw it.';

/**
 * The home page's terminal mock, in the same shape the catalogue declares a
 * port's preview in.
 *
 * It lives here because it is editorial: an invented session, chosen to show
 * the syntax roles off. Keeping it in the catalogue's shape rather than as
 * markup means the home mock is validated by the same tests that check every
 * port's preview — that each role resolves, and that no span paints with
 * nothing. As hardcoded markup it went unchecked, and `roleVar` fails silently.
 */
export const HOME_PREVIEW: Preview = {
  title: 'ghostty — sp_night',
  swatches: {
    label: 'the eight accents, and their bright pairs',
    keys: [
      'brasa',
      'sodio',
      'taxi',
      'ibira',
      'estaiada',
      'sereno',
      'marginal',
      'temporal',
      'brasa_vivo',
      'taxi_vivo',
      'ibira_vivo',
      'sereno_vivo',
      'marginal_vivo',
      'temporal_vivo',
    ],
  },
  body: [
    [
      { t: '~/sp-night ', r: 'ui.accent' },
      { t: '(main) ', r: 'git.modified' },
      { t: '❯ ', r: 'ui.accent_alt' },
      { t: 'cat theme.lua', r: 'ui.fg' },
    ],
    [{ t: '-- the sodium lamp that turns the whole city this color', r: 'syntax.comment' }],
    [
      { t: 'local ', r: 'syntax.keyword' },
      { t: 'palette ', r: 'syntax.variable' },
      { t: '= ', r: 'syntax.operator' },
      { t: 'require', r: 'syntax.keyword' },
      { t: '(', r: 'syntax.punctuation' },
      { t: '"sp_night.palette"', r: 'syntax.string' },
      { t: ')', r: 'syntax.punctuation' },
    ],
    [],
    [
      { t: 'function ', r: 'syntax.keyword' },
      { t: 'M', r: 'syntax.function' },
      { t: '.', r: 'syntax.punctuation' },
      { t: 'setup', r: 'syntax.method' },
      { t: '(', r: 'syntax.punctuation' },
      { t: 'opts', r: 'syntax.parameter' },
      { t: ')', r: 'syntax.punctuation' },
    ],
    [
      { t: '  if ', r: 'syntax.keyword' },
      { t: 'vim', r: 'syntax.builtin' },
      { t: '.o.background ', r: 'syntax.variable' },
      { t: '~= ', r: 'syntax.operator' },
      { t: '"dark" ', r: 'syntax.string' },
      { t: 'then return ', r: 'syntax.keyword' },
      { t: 'nil', r: 'syntax.constant' },
      { t: ', ', r: 'syntax.punctuation' },
      { t: '"dark only, by decision" ', r: 'syntax.string' },
      { t: 'end', r: 'syntax.keyword' },
    ],
    [{ t: 'end', r: 'syntax.keyword' }],
    [],
    [
      { t: '~/sp-night ', r: 'ui.accent' },
      { t: '❯ ', r: 'ui.accent_alt' },
      { t: 'spn check', r: 'ui.fg' },
    ],
    [
      { t: '✓ ', r: 'diagnostic.ok' },
      { t: 'contrast   ', r: 'ui.fg' },
      { t: 'every pairing measured, AA on every surface', r: 'ui.fg_dim' },
    ],
    [
      { t: '✓ ', r: 'diagnostic.ok' },
      { t: 'accents    ', r: 'ui.fg' },
      { t: 'separation ΔE ≥ 0.10 or ΔL ≥ 0.04', r: 'ui.fg_dim' },
    ],
  ],
};
