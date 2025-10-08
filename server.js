// server.js - Updated for Deployment

const { WebSocketServer } = require('ws');
const http = require('http');

// Use the port Render provides, or fall back to 8080 for local testing
const PORT = process.env.PORT || 8080;

// Create a simple HTTP server to respond to Render's health checks
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('ok'); // Respond with 'ok' to any HTTP request
});

// Attach the WebSocket server to the HTTP server
const wss = new WebSocketServer({ server });

// This function sends a message to every single connected client.
function broadcast(data) {
  wss.clients.forEach(client => {
    if (client.readyState === 1) { // 1 means OPEN
      client.send(JSON.stringify(data));
    }
  });
}

// This block runs every time a new player opens your game and connects.
wss.on('connection', ws => {
  console.log(`🚀 New player connected! Total players: ${wss.clients.size}`);
  broadcast({ type: 'update_count', count: wss.clients.size });

  ws.on('close', () => {
    console.log(`😞 Player disconnected. Total players: ${wss.clients.size}`);
    broadcast({ type: 'update_count', count: wss.clients.size });
  });

  ws.on('error', error => {
    console.error('WebSocket error:', error);
  });
});

// Start the HTTP server
server.listen(PORT, () => {
  console.log(`✅ Server started on port ${PORT}`);
});