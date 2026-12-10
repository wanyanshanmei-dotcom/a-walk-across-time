import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('.', import.meta.url));
const site = existsSync(join(root, 'dist/index.html')) ? join(root, 'dist') : root;
const output = await mkdtemp(join(tmpdir(), 'walk-python-'));

try {
  execFileSync(process.env.WALK_PYTHON || 'python3', [
    '-m', 'transcrypt', '-b', '-n', '-k', '-t', '-od', output, 'score_engine.py',
  ], { cwd: root, stdio: 'inherit' });

  await build({
    absWorkingDir: output,
    stdin: {
      contents: [
        "export { dict as pythonDict } from './org.transcrypt.__runtime__.js';",
        "export { make_curve, view_range, draw_future_scenario, imagined_events } from './curve_engine.js';",
        "export { playback_range, compose_passage, compose_score } from './score_engine.js';",
      ].join('\n'),
      resolveDir: output,
    },
    bundle: true,
    format: 'esm',
    outfile: join(site, 'engine.js'),
    banner: { js: '/*! Generated from curve_engine.py and score_engine.py. Do not edit.\n    Includes Transcrypt runtime, Copyright 2014–2023 Jacques de Hooge, GEATEC engineering.\n    Apache-2.0, see assets/licenses/Transcrypt.txt. */' },
  });
} finally {
  await rm(output, { recursive: true, force: true });
}
