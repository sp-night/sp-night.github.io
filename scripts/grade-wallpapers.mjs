/**
 * Dress a flavour's wallpapers in another flavour's colors.
 *
 *   node scripts/grade-wallpapers.mjs            every scene in GRADES
 *   node scripts/grade-wallpapers.mjs --width 800 --out /tmp/x   a quick look
 *   node scripts/grade-wallpapers.mjs --loops <dir>   the animated ones instead
 *
 * <dir> holds the masters as <flavour>/<slug>.mp4, and needs ffmpeg. Each comes
 * out light enough for the page, as <slug>.mp4 (1080p) and <slug>.small.mp4
 * (720p), in its own flavour and in those GRADES makes from Garoa's.
 *
 * Garoa has pictures of its own; the others start from them. Each pixel is
 * measured against Garoa's neutrals (its surfaces and text, dark to light) and
 * moved by the same distance from the other flavour's, so greys take the new
 * tint while a street lamp stays a street lamp.
 *
 * A picture drawn for the flavour is better: save it under the same name, take
 * the scene out of GRADES, and this never touches it again.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const FROM = 'garoa';
const GRADES = {
  noite: ['masp', 'copan', 'roda-rico', 'estaiada', 'fiacao', 'janela'],
  jaragua: ['estaiada', 'fiacao', 'janela', 'roda-rico', 'copan', 'masp'],
};
const NEUTRALS = ['vao', 'laje', 'concreto', 'vidro', 'fiacao', 'fg_muted', 'fg_dim', 'fg'];
/** The surfaces are nearly grey; a whole picture needs a little more of them. */
const TINT = 1.4;

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? null : process.argv[i + 1];
};
const root = join(import.meta.dirname, '..');
const assets = join(root, 'src/assets/wallpapers');
const out = arg('out') ?? assets;
const width = Number(arg('width')) || null;
const loops = arg('loops');

const lin = Float32Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
const enc = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055) * 255;
const toLab = (r, g, b) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const fromLab = (L, a, b) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
};

const palette = JSON.parse(await readFile(join(root, 'src/data/palette.json'), 'utf8'));
const hexOf = (flavor, key) => {
  const f = (palette.flavors ?? palette)[flavor];
  const c = (f.colors ?? f)[key];
  return typeof c === 'string' ? c : c.hex;
};
/** The tint of a flavour's neutrals at each of 256 lightnesses. */
const ramp = (flavor) => {
  const stops = NEUTRALS.map((k) => {
    const n = parseInt(hexOf(flavor, k).slice(1), 16);
    return toLab(lin[n >> 16], lin[(n >> 8) & 255], lin[n & 255]);
  }).sort((x, y) => x[0] - y[0]);
  return Array.from({ length: 256 }, (_, i) => {
    const L = i / 255;
    const k = stops.findIndex((s) => s[0] >= L);
    if (k === 0) return [stops[0][1] * (L / stops[0][0]), stops[0][2] * (L / stops[0][0])];
    if (k < 0) return stops.at(-1).slice(1);
    const [p, q] = [stops[k - 1], stops[k]];
    const t = (L - p[0]) / (q[0] - p[0] || 1);
    return [p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  });
};
const base = ramp(FROM);

/** Move raw RGB pixels, in place, to the tint of `to`. */
const grade = (data, to) => {
  for (let i = 0; i < data.length; i += 3) {
    const [L, a, b] = toLab(lin[data[i]], lin[data[i + 1]], lin[data[i + 2]]);
    const at = Math.min(255, Math.max(0, Math.round(L * 255)));
    // How far this is from a neutral on the warm side: 0 is sky, 1 is a lamp.
    const warm = Math.min(1, Math.max(0, (a * 0.5 + b - 0.01) / 0.05));
    const pull = 1 - warm;
    const rgb = fromLab(
      L,
      a + (to[at][0] * TINT - base[at][0]) * pull,
      b + (to[at][1] * TINT - base[at][1]) * pull,
    );
    for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, Math.max(0, Math.round(enc(rgb[c]))));
  }
};

/** The grade as a lookup table, so ffmpeg moves a frame as grade() would. */
const lut = async (flavor, dir) => {
  const cube = 144;
  const side = 1728;
  const data = Buffer.alloc(side * side * 3);
  for (let i = 0; i < side * side; i++) {
    data[i * 3] = Math.round(((i % cube) * 255) / (cube - 1));
    data[i * 3 + 1] = Math.round(((Math.floor(i / cube) % cube) * 255) / (cube - 1));
    data[i * 3 + 2] = Math.round((Math.floor(i / cube ** 2) * 255) / (cube - 1));
  }
  grade(data, ramp(flavor));
  const file = join(dir, `${flavor}.png`);
  await sharp(data, { raw: { width: side, height: side, channels: 3 } }).png().toFile(file);
  return file;
};

if (loops) {
  const tmp = await mkdtemp(join(tmpdir(), 'sp-loops-'));
  const jobs = [];
  for (const flavor of [FROM, ...Object.keys(GRADES)]) {
    const dir = join(loops, flavor);
    const own = existsSync(dir) ? (await readdir(dir)).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)) : [];
    jobs.push(...own.map((slug) => ({ flavor, slug, from: flavor })));
    for (const slug of GRADES[flavor] ?? []) {
      if (!own.includes(slug) && existsSync(join(loops, FROM, `${slug}.mp4`))) jobs.push({ flavor, slug, from: FROM });
    }
  }
  for (const { flavor, slug, from } of jobs) {
    await mkdir(join(out, flavor), { recursive: true });
    const table = from === flavor ? null : await lut(flavor, tmp);
    for (const [w, crf, name] of [[1920, 26, `${slug}.mp4`], [1280, 28, `${slug}.small.mp4`]]) {
      const scale = `scale=${w}:-2:flags=lanczos`;
      const paint = table
        ? ['-i', table, '-filter_complex', `[0:v]${scale},format=rgb24[v];[v][1:v]haldclut,format=yuv420p`]
        : ['-vf', scale];
      execFileSync('ffmpeg', [
        '-v', 'error', '-y', '-i', join(loops, from, `${slug}.mp4`), ...paint,
        '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', join(out, flavor, name),
      ], { stdio: 'inherit' });
    }
    console.log(`${flavor}/${slug}.mp4`);
  }
  await rm(tmp, { recursive: true });
} else {
  for (const [flavor, slugs] of Object.entries(GRADES)) {
    const to = ramp(flavor);
    await mkdir(join(out, flavor), { recursive: true });
    for (const slug of slugs) {
      let img = sharp(join(assets, FROM, `${slug}.jpg`)).removeAlpha();
      if (width) img = img.resize({ width });
      const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
      grade(data, to);
      await sharp(data, { raw: info }).jpeg({ quality: 90, mozjpeg: true }).toFile(join(out, flavor, `${slug}.jpg`));
      console.log(`${flavor}/${slug}.jpg`);
    }
  }
}
