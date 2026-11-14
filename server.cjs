// cPanel/Passenger entry point. Build with `npm run build` before restarting.
process.env.NODE_ENV = 'production';
// Passenger may start outside the application folder. Load settings from here.
require('@next/env').loadEnvConfig(__dirname);
const http = require('node:http');
const next = require('next');

if (typeof PhusionPassenger !== 'undefined') {
  PhusionPassenger.configure({ autoInstall: false });
}

const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((request, response) => {
    Promise.resolve(handle(request, response)).catch(() => {
      if (!response.headersSent) response.writeHead(500);
      response.end();
    });
  });
  server.on('error', (error) => {
    console.error('Website server failed:', error.code || 'UNKNOWN');
    process.exit(1);
  });
  server.listen(typeof PhusionPassenger !== 'undefined' ? 'passenger' : Number(process.env.PORT || 3000));
}).catch(() => {
  console.error('Website startup failed. Install dependencies and run npm run build before restarting.');
  process.exit(1);
});
