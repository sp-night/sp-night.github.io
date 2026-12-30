/**
 * Guards for what the site built on top of the data in rounds 7–9: the
 * per-flavour headline, the contrast floors drawn on /palette, and the
 * inventory page that must never ship.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrast as pageContrast } from '../src/data/contrast-math';
import { contrast, CONTRAST_POLICY, flavors, floorFor } from '../src/data/palette';
import { groupLede, heroLines } from '../src/data/content';
import contrastJson from '../src/data/contrast.json';
import { GET as contrastRoute } from '../src/pages/contrast.json';
import { portsByGroup } from '../src/data/ports';

describe('hero headline', () => {
  // The home page renders one headline per flavour of the contract. A flavour
  // added upstream with no line here would render a hero with no title.
  it('has three non-empty lines for every flavour in the contract', () => {
    for (const f of flavors) {
      const lines = (heroLines as Record<string, string[] | undefined>)[f.id];
      expect(lines, `no headline for "${f.id}"`).toBeDefined();
      expect(lines).toHaveLength(3);
      for (const line of lines!) expect(line.trim()).not.toBe('');
    }
  });

  it('names no flavour the contract does not have', () => {
    const ids = flavors.map((f) => f.id);
    expect(Object.keys(heroLines).filter((id) => !ids.includes(id))).toEqual([]);
  });
});

describe('published contract', () => {
  // The engine's drift check fetches /contrast.json every day and compares it as
  // data. The page was missing for months and nothing here noticed.
  it('serves the contrast policy at /contrast.json', async () => {
    const res = await (contrastRoute as () => Response)();
    expect(res.headers.get('content-type')).toContain('application/json');
    expect(await res.json()).toEqual(contrastJson);
  });
});

describe('port group pages', () => {
  // One page per group of the catalogue. A group the engine adds with no lede
  // here would render a page that opens on nothing.
  it('has a lede for every group the catalogue fills', () => {
    for (const { group } of portsByGroup) {
      expect(groupLede[group]?.trim(), `no lede for "${group}"`).toBeTruthy();
    }
  });

  // A lede may arrive before its group does. The catalogue reaches this site
  // through a generated pull request that has to pass the test above, so a new
  // group could never land if its lede were refused until then.
  it('has no empty lede', () => {
    for (const [group, lede] of Object.entries(groupLede)) {
      expect(lede.trim(), `empty lede for "${group}"`).not.toBe('');
    }
  });
});

describe('floorFor', () => {
  // The bars on /palette draw these floors. They must be the audit's numbers,
  // not a second opinion.
  it('returns each foreground rule for the surfaces it names', () => {
    for (const rule of CONTRAST_POLICY.filter((r) => r.kind === 'foreground')) {
      for (const surface of rule.surfaces ?? []) {
        expect(floorFor(rule.subject, surface), `${rule.subject} on ${surface}`).toBe(rule.floor);
      }
    }
  });

  it("falls back to the surface's own floor for a color with no rule", () => {
    for (const rule of CONTRAST_POLICY.filter((r) => r.kind === 'surface')) {
      expect(floorFor('taxi', rule.subject), `taxi on ${rule.subject}`).toBe(rule.floor);
    }
  });

  it('is undefined where the policy says nothing', () => {
    expect(floorFor('taxi', 'no-such-surface')).toBeUndefined();
  });
});

describe('/kit', () => {
  // The inventory is for local eyes. Its only guard against shipping is the
  // DEV check in getStaticPaths; if that line changes, this should notice.
  it('emits its route only under astro dev', () => {
    const src = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', '[kit].astro'), 'utf8');
    expect(src).toMatch(/return import\.meta\.env\.DEV \? \[[^\]]*\] : \[\];/);
  });
});

describe('wallpapers', () => {
  // The gallery is built from the folder, so the two must agree both ways.
  it('has copy for every picture and a picture for every copy', () => {
    const dir = join(import.meta.dirname, '../src/assets/wallpapers');
    const files = readdirSync(dir, { recursive: true })
      .map(String)
      .filter((f) => /\.(jpg|png)$/.test(f))
      .map((f) => f.replace(/\.\w+$/, ''))
      // The other shapes of a scene share its copy.
      .map((f) => f.replace(/\.(ultrawide|phone)$/, ''));
    const source = readFileSync(join(import.meta.dirname, '../src/data/wallpapers.ts'), 'utf8');
    const copy = [...source.matchAll(/^  '([a-z-]+)': \{/gm)].map((m) => m[1]);
    expect(copy.sort()).toEqual([...new Set(files.map((f) => f.split('/')[1]))].sort());
    // Whatever the page is wearing, its gallery has something in it.
    for (const f of flavors) expect(files.some((id) => id.startsWith(`${f.id}/`)), f.id).toBe(true);
  });
});

describe('animated wallpapers', () => {
  it('have both sizes and the still they play over', () => {
    const dir = join(import.meta.dirname, '../src/assets/wallpapers');
    const files = readdirSync(dir, { recursive: true }).map(String);
    const loops = files.filter((f) => f.endsWith('.mp4'));
    for (const f of loops) {
      const id = f.replace(/(\.small)?\.mp4$/, '');
      for (const ext of ['jpg', 'mp4', 'small.mp4']) expect(files, f).toContain(`${id}.${ext}`);
      // It plays by itself, so it has to be light.
      expect(statSync(join(dir, f)).size, f).toBeLessThan(2_000_000);
    }
  });
});

describe('the mapping lab', () => {
  it('measures contrast the way the palette does', () => {
    for (const f of flavors) {
      for (const c of f.list) {
        const bg = f.colors.laje!.hex;
        // palette.ts rounds to two places.
        expect(Math.abs(pageContrast(c.hex, bg) - contrast(c.hex, bg))).toBeLessThan(0.0051);
      }
    }
  });

  // The page fills these in by name; a renamed field would arrive empty.
  it('fills in fields the proposal form has', () => {
    const form = readFileSync(join(import.meta.dirname, '../.github/ISSUE_TEMPLATE/port-proposal.yml'), 'utf8');
    for (const id of ['app', 'roles']) expect(form).toMatch(new RegExp(`id: ${id}\\b`));
  });
});
