import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
// Setup express to serve client html
const app = express();
// Server public folder
app.use(express.static("dist/public"));
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
// Active players
const activePlayers = new Map();
// Websocket server
const wss = new WebSocketServer({ port: 5000 });
wss.on('connection', (ws, req) => {
    console.log(`A new player has joined, there are ${wss.clients.size} players total`);
    if (req.url == undefined)
        return; // gaurd condition
    const url = new URL(req.url, 'http://localhost'); // base is required
    const username = url.searchParams.get('name') || 'Anonymous';
    const newPlayer = {
        id: wss.clients.size,
        name: username,
        _connection: ws
    };
    activePlayers.set(newPlayer.id, newPlayer);
    console.log(activePlayers);
    const welcomeMessage = {
        type: 'server_message',
        message: `Welcome, ${newPlayer.name}`
    };
    newPlayer._connection.send(JSON.stringify(welcomeMessage));
    // Broadcast that a new player has joined
    const playerJoinedMessage = {
        type: 'player_joined',
        message: `${newPlayer.name} has joined the game!`
    };
    broadcast(playerJoinedMessage);
});
function broadcast(message) {
    activePlayers.forEach((v, k) => {
        v._connection.send(JSON.stringify(message));
    });
}
//# sourceMappingURL=server.js.map