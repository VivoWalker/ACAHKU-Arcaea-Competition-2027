import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const pages = new Map([
  ['/', ['index.html', 'text/html']],
  ['/overlay/', ['overlay.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']]
]);

export function createApp() {
  return createServer(async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const page = pages.get(request.url.split('?')[0]);
    if (!page) {
      response.writeHead(404).end();
      return;
    }
    const [file, type] = page;
    try {
      const content = await readFile(new URL('./public/' + file, import.meta.url));
      response.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch {
      response.writeHead(500).end();
    }
  });
}

if (import.meta.main) {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT ?? 3000);
  const server = createApp();
  server.listen(port, host, () => {
    console.log('Broadcast server listening at http://' + host + ':' + server.address().port);
  });
}
