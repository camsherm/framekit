import { createServer } from 'node:http';
import { createReadStream, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../site/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
};

// Serve only the application tree. Never expose the repository root or dotfiles.
export async function serve(port = 4198) {
  const paths = new Map();
  for (const folder of ['', 'media/', 'device-previews/', 'vendor/']) {
    for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
      if (!entry.isFile() || entry.name.startsWith('.') || !types[extname(entry.name)]) continue;
      paths.set('/' + folder + entry.name, join(root, folder, entry.name));
    }
  }
  paths.set('/', paths.get('/index.html'));
  const server = createServer((req, res) => {
    const path = paths.get(req.url.split('?')[0]);
    if (!path || !['GET', 'HEAD'].includes(req.method)) return res.writeHead(404).end();
    const stat = statSync(path, { throwIfNoEntry: false });
    if (!stat?.isFile()) return res.writeHead(404).end();
    const size = stat.size;
    const headers = {
      'Content-Type': types[extname(path)],
      'Content-Length': size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    };
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
    if (start > end) return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end();
    if (range) {
      headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
      headers['Content-Length'] = end - start + 1;
    }
    res.writeHead(range ? 206 : 200, headers);
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(path, { start, end });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  });
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(port, '127.0.0.1', resolve),
  );
  return server;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT || 4198));
  console.log('Framekit is running at http://127.0.0.1:' + server.address().port + '/');
}
