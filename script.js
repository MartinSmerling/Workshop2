const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3003;
const PUBLIC_DIR = path.join(__dirname, 'public');
const STYLES_DIR = path.join(PUBLIC_DIR, 'styles');


function handle404(res) {
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('404 - Page Not Found');
}

function handleServerError(res, error) {
  console.error(error);
  res.writeHead(500, { 'Content-Type': 'text/plain' });
  res.end('500 - Internal Server Error');
}


function serveFile(res, filePath, contentType = 'text/html') {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      handleServerError(res, err);
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}


const server = http.createServer((req, res) => {
  try {

    if (req.url === '/api/time') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          datetime: new Date().toISOString()
        })
      );
      return;
    }

    if (req.url.startsWith('/styles/')) {
      const requestedPath = path.normalize(req.url);
      const cssPath = path.join(PUBLIC_DIR, requestedPath);

      if (!cssPath.startsWith(STYLES_DIR)) {
        handle404(res);
        return;
      }

      serveFile(res, cssPath, 'text/css');
      return;
    }

    let filePath;

    switch (req.url) {
      case '/':
        filePath = path.join(PUBLIC_DIR, 'index.html');
        break;
      case '/about':
        filePath = path.join(PUBLIC_DIR, 'about.html');
        break;
      case '/contact':
        filePath = path.join(PUBLIC_DIR, 'contact.html');
        break;
      default:
        handle404(res);
        return;
    }

    serveFile(res, filePath);

  } catch (error) {
    handleServerError(res, error);
  }
});


server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
