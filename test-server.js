const http = require('http');
const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Test server works!');
});
server.listen(4173, '0.0.0.0', () => {
  console.log('✅ Simple server running on http://localhost:4173');
});
