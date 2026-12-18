// Lanterns of the Tidal Court — make.fun entry program (Node 22, stdlib only).
// The playable game is the static site under game/ (open game/index.html in a
// desktop browser; it makes no network requests). This program hands the entry
// in: it copies game/ and screenshots/ beside this file into the output
// directory and writes dossier.json there with the vendored make.fun library,
// which is the summary the judge reads alongside the screenshots.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's: at most 4 screenshots of 256 KiB each, a bounded
// game/ tree, and a dossier text budget. Refusals are reported, not hidden.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Lanterns of the Tidal Court: game, screenshots and dossier written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Dossier refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
