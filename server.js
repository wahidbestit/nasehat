/**
 * Nasehat Backend Server (Node.js Native HTTP)
 * Serves static web assets and provides real-time REST API for Admin updates.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT, 10) || 8115;
const ROOT_DIR = __dirname;
const CONFIG_FILE = path.join(ROOT_DIR, 'server_config.json');

// Ensure server_config.json exists
let serverConfig = { adminPin: 'jokam354' };
if (fs.existsSync(CONFIG_FILE)) {
  try {
    serverConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch (e) {}
} else {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(serverConfig, null, 2), 'utf8');
  } catch (e) {}
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(parsedUrl.pathname);

  // ==================== REST API ENDPOINTS ====================
  if (pathname === '/api/nasehat' && req.method === 'GET') {
    try {
      const dataJsonPath = path.join(ROOT_DIR, 'default_nasehat.json');
      if (fs.existsSync(dataJsonPath)) {
        const raw = fs.readFileSync(dataJsonPath, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
        res.end(raw);
        return;
      } else {
        // Fallback read from data.js
        const dataJsPath = path.join(ROOT_DIR, 'data.js');
        const rawJs = fs.readFileSync(dataJsPath, 'utf8');
        const jsonPart = rawJs.replace(/^[^{[]*/, '').replace(/;?\s*$/, '');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
        res.end(jsonPart);
        return;
      }
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
      return;
    }
  }

  if (pathname === '/api/save-nasehat' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 5 * 1024 * 1024) { // 5MB limit
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const { pin, items } = payload;

        // Check PIN
        if (!pin || pin !== serverConfig.adminPin) {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'PIN Admin tidak valid!' }));
          return;
        }

        if (!Array.isArray(items) || items.length === 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'Data nasehat kosong atau tidak valid!' }));
          return;
        }

        // 1. Write to data.js
        const dataJsContent = 'const INITIAL_NASEHAT_DATA = ' + JSON.stringify(items, null, 2) + ';\n';
        fs.writeFileSync(path.join(ROOT_DIR, 'data.js'), dataJsContent, 'utf8');

        // 2. Write to default_nasehat.json
        fs.writeFileSync(path.join(ROOT_DIR, 'default_nasehat.json'), JSON.stringify(items, null, 2), 'utf8');

        console.log(`[${new Date().toISOString()}] Successfully saved ${items.length} nasehat articles to disk!`);

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: true,
          message: `Berhasil menyimpan ${items.length} nasehat langsung ke server! Seluruh pengunjung kini dapat melihat update terbaru.`,
          count: items.length
        }));
      } catch (err) {
        console.error('Error saving nasehat:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Terjadi kesalahan server: ' + err.message }));
      }
    });
    return;
  }

  if (pathname === '/api/change-pin' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const { currentPin, newPin } = JSON.parse(body);
        if (currentPin !== serverConfig.adminPin) {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'PIN lama salah!' }));
          return;
        }
        if (!newPin || newPin.length < 4) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, message: 'PIN baru minimal 4 karakter!' }));
          return;
        }
        serverConfig.adminPin = newPin;
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(serverConfig, null, 2), 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'PIN Admin di server berhasil diubah!' }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // ==================== STATIC FILE SERVING ====================
  let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') {
    safePath = '/index.html';
  }

  const filePath = path.join(ROOT_DIR, safePath);

  // Security check: ensure path is within ROOT_DIR
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // If file not found, try index.html (SPA Fallback)
      const indexPath = path.join(ROOT_DIR, 'index.html');
      fs.readFile(indexPath, (err2, content) => {
        if (err2) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('404 Not Found');
        } else {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(content);
        }
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': 'no-cache'
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`=========================================`);
  console.log(`🚀 Nasehat Server running on http://127.0.0.1:${PORT}`);
  console.log(`📁 Directory: ${ROOT_DIR}`);
  console.log(`🔒 Admin PIN: ${serverConfig.adminPin}`);
  console.log(`=========================================`);
});
