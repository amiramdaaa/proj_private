// Tiny reverse proxy for LOCAL TESTING only (same job as nginx on the real server):
//   /api/...  -> backend:8000     everything else -> frontend:3000
const http = require('http');

const api = { host: process.env.API_HOST || 'backend', port: Number(process.env.API_PORT || 8000) };
const web = { host: process.env.WEB_HOST || 'frontend', port: Number(process.env.WEB_PORT || 3000) };
const listenPort = Number(process.env.PORT || 80);

http
  .createServer((req, res) => {
    const target = req.url.startsWith('/api/') ? api : web;
    const upstream = http.request(
      { host: target.host, port: target.port, path: req.url, method: req.method, headers: req.headers },
      (r) => {
        res.writeHead(r.statusCode, r.headers);
        r.pipe(res);
      }
    );
    upstream.on('error', () => {
      res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('502 Bad Gateway');
    });
    req.pipe(upstream);
  })
  .listen(listenPort, () => console.log(`proxy on :${listenPort}  /api -> ${api.host}:${api.port}  / -> ${web.host}:${web.port}`));
