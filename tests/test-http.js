const http = require('http');

async function testHttp() {
  const routes = [
    '/',
    '/login',
    '/register',
    '/api/admin/study-programs',
    '/api/admin/institution',
  ];

  console.log('Testing HTTP Endpoints on http://localhost:3000 ...');

  for (const r of routes) {
    await new Promise((resolve) => {
      const req = http.get(`http://127.0.0.1:3000${r}`, (res) => {
        console.log(`Route [${res.statusCode}] GET ${r}`);
        resolve();
      });
      req.on('error', (e) => {
        console.error(`Route [ERR] GET ${r}: ${e.message}`);
        resolve();
      });
    });
  }
}

testHttp();
