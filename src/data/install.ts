/**
 * Derives a safe, single-paste, flavour-aware install command for every port
 * directly from its vendored `install_guide` shell block.
 *
 * Because every command is derived from the catalogue's own verified `sh` block
 * rather than hand-written per app, new ports synced from `sp-night/sp-night`
 * automatically get a 1-click install command for every flavour — and safety
 * caveats (like `herdr` printing its `[theme.custom]` block instead of
 * overwriting `config.toml`) are preserved by construction.
 */
import { expand, type Port } from './ports';
import { splitGuide, type GuideBlock } from './guide';
import { flavors } from './palette';

export interface QuickInstall {
  command: string;
  label: string;
}

const SHELL_LANGS = new Set(['sh', 'bash', 'zsh', 'shell']);

function joinLines(sh: string): string {
  // Collapse backslash line-continuations into single lines first, then chain
  // non-empty command lines with ` && ` so the user can paste one command.
  const unwrapped = sh.replace(/\\\r?\n[ \t]*/g, ' ');
  return unwrapped
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))
    .map((l) => l.replace(/\s{2,}/g, ' '))
    .join(' && ');
}

function retargetFlavor(cmd: string, flavorId: string): string {
  return cmd
    .replaceAll('sp_night_noite', `sp_night_${flavorId}`)
    .replaceAll('sp_night_garoa', `sp_night_${flavorId}`)
    .replaceAll('sp_night_jaragua', `sp_night_${flavorId}`)
    .replaceAll('sp-night-noite', `sp-night-${flavorId}`)
    .replaceAll('sp-night-garoa', `sp-night-${flavorId}`)
    .replaceAll('sp-night-jaragua', `sp-night-${flavorId}`)
    .replace(/(\.\/install\.sh\s+)(noite|garoa|jaragua)\b/g, `$1${flavorId}`);
}

type Code = Extract<GuideBlock, { kind: 'code' }>;

/** The shell block that installs the port, skipping a clone-only fallback if a
 *  curl or install.sh one exists. */
function primaryBlock(blocks: GuideBlock[]): Code | undefined {
  const shell = blocks.filter((b): b is Code => b.kind === 'code' && SHELL_LANGS.has((b.lang || '').toLowerCase()));
  return shell.find((b) => /\b(curl|install\.sh)\b/.test(b.code)) ?? shell[0];
}

export interface Activation {
  /** What to add, with the section it belongs to when the app needs one. */
  code: string;
  /** The guide's own sentence on where it goes, as markdown. */
  where: string;
}

/**
 * The second step. `activate` in the catalogue is one bare line, and it goes in
 * the app's config rather than in the theme file, sometimes under a section
 * (`[general]` in Alacritty). The guide has both, right after the install
 * block, so they are read from there.
 */
export function activation(port: Port, flavorId: string): Activation | null {
  if (!port.activate) return null;
  const line = (id: string) => expand(port.activate!, id, id);
  if (quickInstall(port, flavorId).command.includes(line(flavorId))) return null;

  const blocks = splitGuide(port.install_guide);
  const from = blocks.indexOf(primaryBlock(blocks)!);
  const at = blocks.findIndex(
    (b, i) => i > from && b.kind === 'code' && flavors.some((f) => b.code.includes(line(f.id))),
  );
  const code = blocks[at];
  const prose = blocks[at - 1];
  if (code?.kind !== 'code' || prose?.kind !== 'prose') {
    return { code: line(flavorId), where: `Then add this to your ${port.name} config:` };
  }
  return {
    code: retargetFlavor(code.code, flavorId),
    where: retargetFlavor(prose.md.split(/\n\s*\n/).at(-1)!.trim(), flavorId),
  };
}

export function quickInstall(port: Port, flavorId: string): QuickInstall {
  const primary = primaryBlock(splitGuide(port.install_guide));

  if (!primary) {
    return {
      label: 'install path',
      command: port.install.replaceAll('{flavor}', flavorId),
    };
  }

  const command = retargetFlavor(joinLines(primary.code), flavorId);
  const printsOnly = /^curl\b/.test(command) && !/\s-Lo\s|\s-o\s|>>/.test(command);

  return {
    label: printsOnly
      ? '1-click fetch · paste into config.toml'
      : '1-click install · paste in terminal',
    command,
  };
}
