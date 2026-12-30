import { describe, expect, it } from 'vitest';
import { expand, ports } from '../src/data/ports';
import { flavors } from '../src/data/palette';
import { activation, quickInstall } from '../src/data/install';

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

  it('says where the second step goes, for the flavour shown', () => {
    for (const p of ports) {
      if (!p.activate) continue;
      for (const f of flavors) {
        const on = activation(p, f.id);
        if (!on) continue;
        expect(on.code, `${p.slug}/${f.id}`).toContain(expand(p.activate, f.id, f.label));
        expect(on.where.length, p.slug).toBeGreaterThan(10);
        // The theme file is what step one wrote; the line goes somewhere else.
        expect(on.where, p.slug).not.toContain(`sp_night_${f.id}`);
      }
    }
  });

  it('keeps the section an app needs around that line', () => {
    const code = (slug: string) => activation(ports.find((p) => p.slug === slug)!, 'garoa')!.code;
    expect(code('alacritty')).toContain('[general]');
    expect(code('atuin')).toContain('[theme]');
  });
});
