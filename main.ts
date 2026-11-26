import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = fileURLToPath(new URL('.', import.meta.url));
const targetOutput = process.env.MAKEFUN_OUTPUT_DIR || '/output';

console.log(`[Sky Courier] Initializing dossier generation and bundling into ${targetOutput}...`);

mkdirSync(targetOutput, { recursive: true });

const gameDirectory = join(currentDir, 'game');
const screenshotsDirectory = join(currentDir, 'screenshots');

if (existsSync(gameDirectory)) {
  cpSync(gameDirectory, join(targetOutput, 'game'), { recursive: true });
}

if (existsSync(screenshotsDirectory)) {
  mkdirSync(join(targetOutput, 'screenshots'), { recursive: true });
  cpSync(screenshotsDirectory, join(targetOutput, 'screenshots'), { recursive: true });
}

const dossierJson = buildDossier(targetOutput, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(targetOutput, 'dossier.json'), dossierJson);
console.log(`[Sky Courier] Dossier successfully compiled and written to ${join(targetOutput, 'dossier.json')}`);
