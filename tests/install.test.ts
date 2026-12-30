import { describe, expect, it } from 'vitest';
import { ports } from '../src/data/ports';
import { flavors } from '../src/data/palette';
import { quickInstall } from '../src/data/install';

describe('1-click install commands', () => {
  it('produces a flavour-targeted single-line command for every port and flavour', () => {
    for (const p of ports) {
      for (const f of flavors) {
        const res = quickInstall(p, f.id);
        expect(res.command.length, `${p.slug}/${f.id}`).toBeGreaterThan(10);
        expect(res.command, `${p.slug}/${f.id} should be single-line`).not.toContain('\n');
        expect(
          res.command.includes(`sp_night_${f.id}`) ||
            res.command.includes(`sp-night-${f.id}`) ||
            res.command.includes(`install.sh ${f.id}`),
          `${p.slug}/${f.id} should target "${f.id}": ${res.command}`,
        ).toBe(true);
      }
    }
  });

  it('never overwrites herdr config.toml with curl -o', () => {
    const herdr = ports.find((p) => p.slug === 'herdr')!;
    for (const f of flavors) {
      const res = quickInstall(herdr, f.id);
      expect(res.command).not.toMatch(/\s-[A-Za-z]*o\s|>/);
      expect(res.label).toContain('config.toml');
    }
  });
});
