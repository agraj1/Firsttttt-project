import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.mp4':'video/mp4', '.svg':'image/svg+xml' };
createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const safe = normalize(pathname).replace(/^[/\\]+/, '');
    const candidates = pathname === '/' ? [join(root, 'index.html')] : [resolve(root, safe), resolve(root, 'public', safe)];
    let file;
    for (const candidate of candidates) {
      if (candidate !== root && !candidate.startsWith(root + sep)) continue;
      try {
        file = (await stat(candidate)).isDirectory() ? join(candidate, 'index.html') : candidate;
        break;
      } catch { /* Try the public asset directory next. */ }
    }
    if (!file) { res.writeHead(404); res.end('Not found'); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control':'no-cache' });
    res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(3000, '127.0.0.1', () => console.log('Guru Art Gallery is ready at http://localhost:3000'));
