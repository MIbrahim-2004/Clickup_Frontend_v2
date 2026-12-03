const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const aliases = new Map([
  ['/enterprise', '/plans/enterprise/'], ['/enterprise/', '/plans/enterprise/'],
  ['/contact-sales', '/contact/contact-sales/'], ['/contact-sales/', '/contact/contact-sales/'],
  ['/solutions', '/teams/'], ['/solutions/', '/teams/']
]);
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.mp4': 'video/mp4'
};

function safeFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.join(dist, normalized);
  return candidate.startsWith(dist) ? candidate : null;
}

function createServer() {
  return http.createServer((request, response) => {
    let urlPath;
    try { urlPath = new URL(request.url, 'http://localhost').pathname; } catch { response.writeHead(400); response.end('Bad request'); return; }
    if (aliases.has(urlPath)) { response.writeHead(302, { Location: aliases.get(urlPath) }); response.end(); return; }
    let file = safeFile(urlPath);
    if (!file) { response.writeHead(403); response.end('Forbidden'); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!path.extname(file) && !fs.existsSync(file)) file = path.join(file, 'index.html');
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      fs.createReadStream(file).pipe(response);
      return;
    }
    if (path.extname(urlPath)) { response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); response.end('Asset not found'); return; }
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    fs.createReadStream(path.join(dist, '404.html')).pipe(response);
  });
}

function start(port = Number(process.env.PORT || 4173)) {
  const server = createServer();
  server.listen(port, '127.0.0.1', () => console.log(`Preview available at http://127.0.0.1:${port}`));
  return server;
}

module.exports = { createServer, start };
if (require.main === module) start();
