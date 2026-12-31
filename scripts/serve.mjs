// Serves a finished build the way GitHub Pages does: under a base path, with 404.html and gzip.
// Usage: node scripts/serve.mjs <dir> <port> <base>
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const [dir = 'dist', port = '4391', base = '/'] = process.argv.slice(2);
const root = path.resolve(dir);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

http
  .createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    let file = pathname.startsWith(base) ? path.join(root, decodeURIComponent(pathname.slice(base.length))) : '';
    if (pathname.endsWith('/')) file = path.join(file, 'index.html');
    let status = 200;
    let body = file.startsWith(root + path.sep) ? await readFile(file).catch(() => null) : null;
    if (!body) {
      status = 404;
      file = path.join(root, '404.html');
      body = await readFile(file);
    }
    const type = types[path.extname(file)] ?? 'application/octet-stream';
    const zip = /text|xml|svg|javascript/.test(type) && /gzip/.test(request.headers['accept-encoding'] ?? '');
    response.writeHead(status, { 'content-type': type, ...(zip && { 'content-encoding': 'gzip' }) });
    response.end(zip ? gzipSync(body) : body);
  })
  .listen(Number(port));
