import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';
import { PNG } from 'pngjs';
import { createHash } from 'node:crypto';
import { openPage } from '../bin/chrome.js';
import { duration } from '../bin/options.js';

const here = import.meta.dirname,
  root = path.resolve(here, '..');
const output = path.join(here, 'dist');
const audio = process.env.PV_AUDIO;
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

async function prepare() {
  const made = fs.mkdtempSync(path.join(here, 'dist-build-'));
  const files = new Map(),
    cuts = new Map();
  function put(name, bytes) {
    files.set(name, bytes);
    if (!name.endsWith('.svg') && name !== 'assets/end/friends.png' && name !== 'assets/sprites/Overworld/spr_flowey_0.png')
      return;
    fs.mkdirSync(path.dirname(path.join(made, name)), { recursive: true });
    fs.writeFileSync(path.join(made, name), bytes);
  }
  // Binary concatenation leaves every source image intact. Each pack has its
  // own content address and can be fetched independently on a cold visit.
  function packImages() {
    const packs = [];
    let list = [],
      size = 0;
    function flush() {
      if (!list.length) return;
      const bytes = Buffer.concat(list.map(([name]) => files.get(name)));
      const id = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
      const file = 'textures/' + id + '.bin';
      fs.writeFileSync(path.join(made, file), bytes);
      packs.push({ file, list });
      list = [];
      size = 0;
    }
    fs.mkdirSync(path.join(made, 'textures'));
    const names = [...files.keys()],
      through = {};
    let from = 0;
    for (const [section, end] of cuts) {
      for (const name of names.slice(from, end).sort()) {
        const length = files.get(name).length;
        if (length + size > 10 * 1024 * 1024) flush();
        list.push([name, length, mime[path.extname(name)]]);
        size += length;
      }
      through[section] = packs.length + Number(list.length > 0);
      from = end;
      if (section === 'o4') flush(); // First 51 seconds, before the large battle atlases.
    }
    flush();
    if (!through.o4 || from !== files.size) throw Error('Incomplete scene index');
    return { packs, through };
  }
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const name = decodeURIComponent(url.pathname.slice(1));
      if (req.method === 'POST' && /^cut\/[a-z0-9]+$/.test(name)) {
        cuts.set(name.slice(4), files.size);
        return res.end('ok');
      }
      if (req.method === 'POST' && /^tiles\/[0-9a-f]+\.png$/.test(name)) {
        const width = Number(url.searchParams.get('w')),
          height = Number(url.searchParams.get('h'));
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const data = Buffer.concat(chunks);
        if (data.length !== width * height * 4 || !(width > 0 && height > 0)) throw Error('Invalid pixels');
        put(name, PNG.sync.write({ width, height, data }));
        return res.end('ok');
      }
      const ext = path.extname(name);
      if (!/^(src\/|watch\/(collect|tiles)\.js$)/.test(name) || /[\\:]|\.\./.test(name) || !mime[ext]) {
        res.writeHead(404).end();
        return;
      }
      const bytes = fs.readFileSync(path.join(root, name));
      if (name.startsWith('src/assets/') && mime[ext].startsWith('image/')) put(name.slice(4), bytes);
      res.setHeader('Content-Type', mime[ext]);
      res.end(bytes);
    } catch (e) {
      console.error(e);
      res.writeHead(500).end();
    }
  });
  try {
    // A silent track keeps the same media clock when building from a clean checkout.
    const input = audio
      ? ['-i', path.resolve(audio), '-map', '0:a:0', '-c:a', 'copy']
      : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(duration), '-c:a', 'aac'];
    if (!audio) console.log('No PV_AUDIO supplied. Building a silent player.');
    execFileSync(
      process.env.PV_FFMPEG || 'ffmpeg',
      [
        '-v',
        'error',
        ...input,
        '-map_metadata',
        '-1',
        '-movflags',
        '+faststart',
        path.join(made, 'mix.m4a'),
      ],
      { stdio: 'inherit', windowsHide: true }
    );
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const page = await openPage('http://127.0.0.1:' + server.address().port + '/src/index.html?width=640');
    try {
      const { programs, usage } = await page.evaluate(async () => {
        const { stage } = await import('/src/engine/main.js');
        return (await import('/watch/collect.js')).collect(stage);
      });
      fs.writeFileSync(path.join(made, 'stage.json'), JSON.stringify({ programs, usage, ...packImages() }));
      console.log(programs.length, 'programs,', files.size, 'textures');
    } finally {
      await page.close();
    }
    fs.rmSync(output, { force: true, recursive: true });
    fs.renameSync(made, output);
  } finally {
    server.close();
    fs.rmSync(made, { force: true, recursive: true });
  }
}
if (!process.argv.includes('--bundle-only')) await prepare();
if (!process.argv.includes('--prepare-only')) {
  // Invalidate rendered frames when the art, renderer or soundtrack changes.
  // Player UI releases should leave viewers' existing copies intact.
  const engine = await build({
    entryPoints: [path.join(here, 'renderer.js')],
    bundle: true, minify: true, format: 'esm', target: 'es2022', write: false,
  });
  const version = createHash('sha256').update('film-v1').update(engine.outputFiles[0].contents)
    .update(fs.readFileSync(path.join(output, 'stage.json')))
    .update(fs.readFileSync(path.join(output, 'mix.m4a'))).digest('hex');
  const mixBytes = String(fs.statSync(path.join(output, 'mix.m4a')).size);
  const notices = (...packages) => ({
    js: packages.map(name =>
      '/*! ' + name + '\n' + fs.readFileSync(path.join(here, 'node_modules', name, 'LICENSE'), 'utf8') + '\n*/'
    ).join('\n'),
  });
  await build({
    entryPoints: [path.join(here, 'watch.js')],
    footer: notices('media-chrome', 'mediabunny'),
    external: ['./save-pictures.js'],
    define: { FILM_VERSION: JSON.stringify(version), MIX_BYTES: mixBytes },
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2022',
    outfile: path.join(output, 'watch.js'),
  });
  await build({
    entryPoints: [path.join(here, 'save-pictures.js')],
    footer: notices('mp4box'),
    bundle: true, minify: true, format: 'esm', target: 'es2022',
    outfile: path.join(output, 'save-pictures.js'),
  });
  await build({
    entryPoints: [path.join(here, '_worker.js')],
    define: { MIX_BYTES: mixBytes },
    format: 'esm',
    outfile: path.join(output, '_worker.js'),
  });
  for (const name of ['index.html', 'watch.css', '_headers', '_routes.json', 'heart.svg'])
    fs.copyFileSync(path.join(here, name), path.join(output, name));
  for (const f of fs.readdirSync(output, { recursive: true })) {
    const stat = fs.statSync(path.join(output, f));
    if (stat.isFile() && (stat.size > 25 * 1024 * 1024 || !/\.(js|json|css|html|png|bin|svg|m4a)$|^_headers$/.test(f)))
      throw Error('Unexpected file or too large for Pages: ' + f);
  }
}
