/* server.js — Node.js فقط */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 5500;
const PAGE = path.join(__dirname, 'client_executor.html');

const AVAILABLE = ['🍎','🍌','🍇','🍓','🍒','🍑','🥝','🍍','🍉','🥥'];
const PAIRS = 8;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];

  /* تقديم الصفحة */
  if (req.method === 'GET' && (url === '/' || url === '/client_executor.html')) {
    fs.readFile(PAGE, (err, data) => {
      if (err) { res.writeHead(500); return res.end('Server error'); }
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store'
      });
      res.end(data);
    });
    return;
  }

  /* نقطة الأوامر */
  if (req.method === 'POST' && url === '/server') {
    const chosen = AVAILABLE.slice(0, PAIRS);
    const deck = shuffle([...chosen, ...chosen]);

    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({
      status: 'execute',
      token: crypto.randomBytes(16).toString('hex'),
      params: {
        title: 'لعبة مطابقة البطاقات',
        pairs: PAIRS,
        deck,
        theme: { primary: '#7c3aed', accent: '#06b6d4' }
      }
    }));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end('{}');
});

server.listen(PORT, '0.0.0.0', () =>
  console.log('Running on port ' + PORT));