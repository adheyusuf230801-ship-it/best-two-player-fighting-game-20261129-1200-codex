import { createServer } from 'node:http';
import { createReadStream, realpathSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = realpathSync(fileURLToPath(new URL('./game', import.meta.url)));
const option = process.argv.indexOf('--port');
const port = Number(option < 0 ? process.env.PORT || 8080 : process.argv[option + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Port must be an integer from 1 to 65535');
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
};
const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end(); return;
  }
  let name: string;
  try { name = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname); }
  catch { res.writeHead(400).end('Malformed URL'); return; }
  if (name.includes('\0') || name.includes('\\')) { res.writeHead(400).end('Invalid path'); return; }
  if (name.endsWith('/')) name += 'index.html';
  let target = resolve(base, '.' + name);
  if (!target.startsWith(base + sep)) { res.writeHead(403).end('Outside game directory'); return; }
  try {
    target = realpathSync(target);
    if (!target.startsWith(base + sep)) { res.writeHead(403).end('Outside game directory'); return; }
    const info = statSync(target);
    if (!info.isFile()) { res.writeHead(404).end('File not found'); return; }
    res.writeHead(200, {
      'Content-Type': types[extname(target).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(target).on('error', () => res.destroy()).pipe(res);
  } catch { res.writeHead(404).end('File not found'); }
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log(`EMBERFALL DUEL · http://127.0.0.1:${port}`));
