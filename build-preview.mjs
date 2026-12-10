import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from 'esbuild';

const root = path.dirname(fileURLToPath(import.meta.url));
const site = existsSync(path.join(root, 'dist/index.html')) ? path.join(root, 'dist') : root;
const read = name => readFile(path.join(site, name), 'utf8');
const [page, stylesheet, icon, license] = await Promise.all([
  'index.html', 'style.css', 'favicon.svg', 'assets/licenses/Transcrypt.txt',
].map(read));
let audio = await read('audio.js');
for (const name of ['C2', 'C3', 'C4', 'C5']) {
  const sample = await readFile(path.join(site, 'assets/piano', name + '.mp3'));
  audio = audio.replace('./assets/piano/' + name + '.mp3', 'data:audio/mpeg;base64,' + sample.toString('base64'));
}
const bundle = await build({
  absWorkingDir: site,
  entryPoints: [path.join(site, 'app.js')],
  bundle: true,
  format: 'iife',
  write: false,
  supported: { 'inline-script': false },
  plugins: [{
    name: 'inline-piano-samples',
    setup(builder) {
      builder.onLoad({ filter: /[/\\]audio\.js$/ }, () => ({ contents: audio }));
    },
  }],
});
const script = bundle.outputFiles[0].text;

const standalone = page
  .replace('<!doctype html>', () => '<!doctype html>\n<!--\n' + license + '-->')
  .replace(/<link rel="stylesheet" href="\.\/style\.css(?:\?[^\"]*)?">/, () => '<style>\n' + stylesheet + '</style>')
  .replace('href="./favicon.svg"', 'href="data:image/svg+xml;base64,' + Buffer.from(icon).toString('base64') + '"')
  .replace(/<script type="module" src="\.\/app\.js(?:\?[^\"]*)?"><\/script>/, () => '<script>\n' + script + '</script>');

await writeFile(path.join(root, 'preview.html'), standalone);
console.log('Created preview.html, a standalone local version.');
