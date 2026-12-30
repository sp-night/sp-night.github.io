/**
 * The wallpapers, found rather than listed: drop a picture in
 * `src/assets/wallpapers/<flavour>/<slug>.jpg`, give the scene a line in
 * COPY, and it is in that flavour's gallery on /wallpapers. The same scene can be
 * in more than one: scripts/grade-wallpapers.mjs makes the Noite and Jaraguá
 * ones out of Garoa's, until a flavour has a picture of its own.
 *
 * That file is the 16:9 one, and 3840×2160 is the size to aim for. The same
 * scene composed for another screen sits beside it as `<slug>.ultrawide.jpg`
 * (21:9, 3440×1440 or more) and `<slug>.phone.jpg` (9:20, 1440×3200). Smaller
 * sizes are cut from these at build time, and nothing is ever scaled up.
 *
 * A scene that moves has a loop beside it too, `<slug>.mp4` and
 * `<slug>.small.mp4`, made by scripts/grade-wallpapers.mjs --loops.
 */
import type { ImageMetadata } from 'astro';
import { flavors } from './palette';

const files = import.meta.glob<ImageMetadata>('../assets/wallpapers/*/*.{jpg,png}', {
  eager: true,
  import: 'default',
});

const loops = import.meta.glob<string>('../assets/wallpapers/*/*.mp4', {
  eager: true,
  query: '?url',
  import: 'default',
});
const loopOf = (id: string) => {
  const [full, small] = [`${id}.mp4`, `${id}.small.mp4`].map((f) => loops[`../assets/wallpapers/${f}`]);
  return full && small ? { full, small } : undefined;
};

/** By scene, in the order the gallery shows them. */
export const COPY: Record<string, { title: string; place: string; alt: string }> = {
  'pico-anoitecer': {
    title: 'Pico ao anoitecer',
    place: 'Pico do Jaraguá, last light',
    alt: 'The Pico do Jaraguá at dusk with its television tower lit, above the houses and street lamps at its foot',
  },
  'silhueta': {
    title: 'Silhueta',
    place: 'the range, after dark',
    alt: 'The peak and its towers as layered silhouettes, with araucarias and a few lit windows in front',
  },
  'roda-rico': {
    title: 'Roda Rico',
    place: 'Parque Villa-Lobos, across the Pinheiros',
    alt: 'A lit Ferris wheel in the drizzle above the river, with the marginal and a commuter train in front',
  },
  'fiacao': {
    title: 'Fiação',
    place: 'any street, after midnight',
    alt: 'A pigeon on the overhead wires beside a sodium street lamp and a wet, empty road',
  },
  'estaiada': {
    title: 'Estaiada',
    place: 'Ponte Octávio Frias de Oliveira',
    alt: 'The cable-stayed bridge seen from the river, its cables teal against heavy clouds',
  },
  'janela': {
    title: 'Janela',
    place: 'from the desk, with coffee',
    alt: 'The city through a rainy apartment window, with a steaming mug on the sill',
  },
  'copan': {
    title: 'Copan',
    place: 'Avenida Ipiranga, from a rooftop',
    alt: 'The curved façade of the Copan building with a few lit windows, seen from a rooftop',
  },
  'masp': {
    title: 'MASP',
    place: 'the free span, Avenida Paulista',
    alt: 'The red pillars of the MASP reflected on the wet pavement under its free span',
  },
};

export const SHAPES = ['ultrawide', 'phone'] as const;
export type Shape = (typeof SHAPES)[number];

/** What each picture is offered in, largest first. */
const WIDTHS: Record<'desktop' | Shape, number[]> = {
  desktop: [3840, 2560, 1920],
  ultrawide: [5120, 3440, 2560],
  phone: [1440, 1080],
};
export const widthsFor = (shape: 'desktop' | Shape, native: number): number[] => {
  const fit = WIDTHS[shape].filter((w) => w <= native);
  return fit.length ? fit : [native];
};

export interface Wallpaper {
  id: string;
  slug: string;
  flavor: string;
  image: ImageMetadata;
  /** The same scene composed for other screens, where it exists. */
  shapes: Partial<Record<Shape, ImageMetadata>>;
  /** The same scene moving, where it does: 1080p, and 720p for small screens. */
  loop?: { full: string; small: string };
  title: string;
  place: string;
  alt: string;
}

const byId = new Map(
  Object.entries(files).map(([p, image]) => [p.replace(/^.*wallpapers\//, '').replace(/\.\w+$/, ''), image]),
);

const order = Object.keys(COPY);

export const wallpapers: Wallpaper[] = [...byId]
  .filter(([id]) => !id.includes('.'))
  .map(([id, image]) => {
    const [flavor, slug] = id.split('/') as [string, string];
    const copy = COPY[slug];
    if (!copy) throw new Error(`wallpaper ${id} has no copy in src/data/wallpapers.ts`);
    if (!flavors.some((f) => f.id === flavor)) throw new Error(`wallpaper ${id}: no flavour called ${flavor}`);
    const shapes = Object.fromEntries(
      SHAPES.flatMap((s) => (byId.has(`${id}.${s}`) ? [[s, byId.get(`${id}.${s}`)!]] : [])),
    );
    return { id, slug, flavor, image, shapes, loop: loopOf(id), ...copy };
  })
  .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));

export const wallpapersOf = (flavor: string): Wallpaper[] => wallpapers.filter((w) => w.flavor === flavor);
