import { cpSync, existsSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const home = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  // Permit local out/ directories, but never overwrite source or an ancestor.
  const inside = (path: string) => path === '' || (path !== '..' && !path.startsWith('../') && !isAbsolute(path));
  function checkOutput(target: string) {
    if (inside(relative(target, home)) || ['game', 'screenshots', 'vendor', '.git', '.agents', '.aws', '.codex', '.makefun'].some(
      name => inside(relative(join(home, name), target)))) {
      throw new Error('Output overlaps protected source directories');
    }
  }
  checkOutput(output);
  for (const name of ['index.html', 'src/main.js', 'src/world.js', 'src/audio.js', 'src/shots.js',
    'src/config.js', 'src/fighters.js', 'src/input.js', 'src/render.js']) {
    if (!existsSync(join(home, 'game', name))) throw new Error(`Missing game/${name}`);
  }
  // Validate the complete entry before replacing any previous package contents.
  buildDossier(home, caps);
  mkdirSync(output, { recursive: true });
  const target = realpathSync(output);
  checkOutput(target);
  for (const name of ['game', 'screenshots']) {
    rmSync(join(target, name), { recursive: true, force: true });
    cpSync(join(home, name), join(target, name), { recursive: true });
  }
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
  console.log(`EMBERFALL DUEL packaged in ${output}`);
} catch (error) {
  console.error(`Packaging failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
