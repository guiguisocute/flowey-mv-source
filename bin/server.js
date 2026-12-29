import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import { pipeline } from 'node:stream/promises';

const root = fileURLToPath(new URL('../src/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export async function serve(width, encoder) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const files = new Map();
  for (const entry of entries) {
    if (!entry.isFile() || !Object.hasOwn(types, extname(entry.name))) continue;
    const file = join(entry.parentPath, entry.name);
    files.set('/' + file.slice(root.length).split(sep).join('/'), file);
  }

  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, origin);
      const file = files.get(url.pathname);
      if (request.method === 'GET' && file) {
        response.setHeader('Content-Type', types[extname(file)]);
        await pipeline(createReadStream(file), response);
        return;
      }

      if (
        request.method === 'POST' &&
        url.pathname === '/frame' &&
        encoder &&
        request.headers.origin === origin &&
        request.headers['content-type'] === 'application/octet-stream' &&
        Number(request.headers['content-length']) === width * ((width * 9) / 16) * 4
      ) {
        await encoder(request);
        response.writeHead(204).end();
        return;
      }
      response.writeHead(404).end();
    } catch (error) {
      if (!response.headersSent) response.writeHead(500);
      response.end();
      console.error(error.message);
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  return {
    url: origin + '/index.html?width=' + width,
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}
