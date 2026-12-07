const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'font/otf',
  '.pdf': 'application/pdf'
};

const server = http.createServer((req, res) => {
  // Tratar URL e remover query string
  let parsedUrl = req.url.split('?')[0];

  // Se for raiz, redirecionar para a tela de login (pronto para uso real)
  if (parsedUrl === '/' || parsedUrl === '') {
    res.writeHead(302, { 'Location': '/frontend/pages/login/login.html' });
    res.end();
    return;
  }

  // Decodificar URI
  let safePath = decodeURIComponent(parsedUrl);
  let filePath = path.join(ROOT_DIR, safePath);

  // Evitar directory traversal
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Proibido');
    return;
  }

  // Se for diretório, procurar index.html
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h2>404 - Página Não Encontrada</h2>
          <p>O arquivo requisitado não foi localizado.</p>
          <a href="/frontend/pages/Dashboard/Dashboard.html" style="color: #6C38F8; font-weight: bold;">Voltar para o Dashboard</a>
        </div>
      `);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*'
    });

    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` GymTrack Frontend rodando localmente!`);
  console.log(` Acesse no navegador: http://localhost:${PORT}`);
  console.log(` Dashboard: http://localhost:${PORT}/frontend/pages/Dashboard/Dashboard.html`);
  console.log(` Alunos:    http://localhost:${PORT}/frontend/pages/Alunos/alunos.html`);
  console.log(` Avaliação: http://localhost:${PORT}/frontend/pages/Avaliacao/avaliacao.html`);
  console.log(` Guia:      http://localhost:${PORT}/frontend/pages/Guia/guia.html`);
  console.log(`=======================================================`);
});
