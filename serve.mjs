import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.webp': 'image/webp' };
const root = new URL('./dist/', import.meta.url);
const files = new Set(['index.html', 'app.mjs', 'planner.mjs', 'style.css', 'cover.webp']);
const port = Number(process.env.PORT || 4173);
createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  try {
    if (!files.has(file)) {
      response.writeHead(404).end();
      return;
    }
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.svg': 'image/svg+xml' };
const root = new URL('./dist/', import.meta.url);
const files = new Set(['index.html', 'app.mjs', 'planner.mjs', 'style.css', 'cover.svg']);
const port = Number(process.env.PORT || 4173);
createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const file = pathname === '/' ? 'index.html' : pathname.slice(1);
  try {
    if (!files.has(file)) {
      response.writeHead(404).end();
      return;
    }
    const content = await readFile(new URL(file, root));
    response.writeHead(200, { 'Content-Type': types[extname(file)] }).end(content);
  } catch {
    response.writeHead(503).end('Run npm run build before starting the preview.');
  }
}).listen(port, '127.0.0.1', () => console.log(`BalconyFit at http://127.0.0.1:${port}`));
    const content = await readFile(new URL(file, root));
    response.writeHead(200, { 'Content-Type': types[extname(file)] }).end(content);
  } catch {
    response.writeHead(503).end('Run npm run build before starting the preview.');
  }
}).listen(port, '127.0.0.1', () => console.log(`BalconyFit at http://127.0.0.1:${port}`));
