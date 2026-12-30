/**
 * The wallpapers, found rather than listed: drop a picture in
 * `src/assets/wallpapers/<flavour>/<slug>.jpg`, give it a line in COPY, and it
 * is on /wallpapers and in its flavour's window on the home page.
 */
import type { ImageMetadata } from 'astro';
import { flavors } from './palette';

const files = import.meta.glob<ImageMetadata>('../assets/wallpapers/*/*.{jpg,png}', {
  eager: true,
  import: 'default',
});

/** In the order the gallery shows them. */
export const COPY: Record<string, { title: string; place: string; alt: string }> = {
  'garoa/roda-rico': {
    title: 'Roda Rico',
    place: 'Parque Villa-Lobos, across the Pinheiros',
    alt: 'A lit Ferris wheel in the drizzle above the river, with the marginal and a commuter train in front',
  },
  'garoa/fiacao': {
    title: 'Fiação',
    place: 'any street, after midnight',
    alt: 'A pigeon on the overhead wires beside a sodium street lamp and a wet, empty road',
  },
  'garoa/estaiada': {
    title: 'Estaiada',
    place: 'Ponte Octávio Frias de Oliveira',
    alt: 'The cable-stayed bridge seen from the river, its cables teal against heavy clouds',
  },
  'garoa/janela': {
    title: 'Janela',
    place: 'from the desk, with coffee',
    alt: 'The city through a rainy apartment window, with a steaming mug on the sill',
  },
  'garoa/copan': {
    title: 'Copan',
    place: 'Avenida Ipiranga, from a rooftop',
    alt: 'The curved façade of the Copan building with a few lit windows, seen from a rooftop',
  },
  'garoa/masp': {
    title: 'MASP',
    place: 'the free span, Avenida Paulista',
    alt: 'The red pillars of the MASP reflected on the wet pavement under its free span',
  },
};

export interface Wallpaper {
  id: string;
  slug: string;
  flavor: string;
  image: ImageMetadata;
  title: string;
  place: string;
  alt: string;
}

export const wallpaperIds = Object.keys(files).map((p) => p.replace(/^.*wallpapers\//, '').replace(/\.\w+$/, ''));

const order = Object.keys(COPY);

export const wallpapers: Wallpaper[] = Object.entries(files)
  .map(([path, image]) => {
    const id = path.replace(/^.*wallpapers\//, '').replace(/\.\w+$/, '');
    const [flavor, slug] = id.split('/') as [string, string];
    const copy = COPY[id];
    if (!copy) throw new Error(`wallpaper ${id} has no copy in src/data/wallpapers.ts`);
    if (!flavors.some((f) => f.id === flavor)) throw new Error(`wallpaper ${id}: no flavour called ${flavor}`);
    return { id, slug, flavor, image, ...copy };
  })
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

export const wallpapersOf = (flavor: string): Wallpaper[] => wallpapers.filter((w) => w.flavor === flavor);
