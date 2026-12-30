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
import type { Port } from './ports';
import { splitGuide } from './guide';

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

export function quickInstall(port: Port, flavorId: string): QuickInstall {
  const blocks = splitGuide(port.install_guide).filter(
    (b): b is { kind: 'code'; lang: string; code: string } =>
      b.kind === 'code' && SHELL_LANGS.has((b.lang || '').toLowerCase()),
  );

  // Prefer the primary install shell block (skip clone-only fallback if a curl
  // or install.sh block exists).
  const primary =
    blocks.find((b) => /\b(curl|install\.sh)\b/.test(b.code)) ?? blocks[0];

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
