import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/map.css': ['map.css', 'text/css; charset=utf-8'],
  '/map.js': ['map.js', 'text/javascript; charset=utf-8'],
  '/sample.js': ['sample.js', 'text/javascript; charset=utf-8'],
};

export async function startPreview(port = 0) {
  const server = createServer(async (request, response) => {
    const entry = files[new URL(request.url, 'http://localhost').pathname];
    if (!entry) { response.writeHead(404).end(); return; }
    try {
      const body = await readFile(new URL(entry[0], import.meta.url));
      response.writeHead(200, { 'Content-Type': entry[1], 'Cache-Control': 'no-store' }).end(body);
    } catch { response.writeHead(500).end(); }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((resolve) => server.close(resolve)) };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { origin } = await startPreview(Number(process.env.PORT ?? 4330));
  console.log(`English: ${origin}/?lang=en\n中文: ${origin}/?lang=zh`);
}
