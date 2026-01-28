/*
  Imports: what's going on here?

  - express: regular runtime import. We need the Express function at runtime.

  - { WebSocketServer, WebSocket } from 'ws':
    We import WebSocket explicitly so TypeScript knows which WebSocket type we mean.
    In browsers there is a global WebSocket, but in Node there isn't (unless a lib adds it).
    Importing from 'ws' avoids "globalThis confusion" and makes the type unambiguous.

  - type { Player, PlayerID } ... and type { ServerEvent } ... :
    The `type` keyword means "TypeScript-only import".
    These types/interfaces do not exist at runtime - they are erased when compiled to JS.
    (So we use `type` to be clear: this is for the compiler, not for Node.)

    Also: why the `.js` extension?
    We run the compiled output as ES Modules in Node.
    Node resolves real files, so the import path must match the emitted JavaScript file name.
    That’s why the TypeScript source can be .ts, but the import points to .js.

  - import * as crypto from 'crypto':
    Node's crypto module exports many functions. We want everything under one namespace object.
    That lets us call crypto.randomUUID() clearly.

    Could we do `import { randomUUID } from 'crypto'` instead?
    Yes - that also works, and it's totally fine.
    Using `* as crypto` is just a style choice:
      - Pros: reads like "use crypto module", matches docs, avoids many named imports
      - Cons: slightly more syntax at first
*/
import express from 'express'
import { WebSocketServer, WebSocket } from 'ws'
import type { Player, PlayerID } from '../types/player.js'
import type { ServerEvent } from '../types/events.js'
import * as crypto from 'crypto'


// Serve the client files (HTML/CSS/JS)
const app = express()
app.use(express.static('dist/public'))

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000')
})


// Game state: quick lookup by id -> Player
// Map<PlayerID, Player> means: key is a PlayerID, value is a Player object
const activePlayers = new Map<PlayerID, Player>()


// WebSockets are long-lived connections (not request/response like HTTP)
const wss: WebSocketServer = new WebSocketServer({ port: 5000 })

wss.on('connection', (ws: WebSocket, req) => {
  console.log(`A new player has joined, there are ${wss.clients.size} players total`)

  // Without a URL we can't read the query string (like ?name=...)
  if (req.url == undefined) return

  // The base is required because req.url is only the path + query
  const url = new URL(req.url, 'http://localhost')
  const username = url.searchParams.get('name') || 'Anonymous'

  // UUIDs are unique strings - perfect as player IDs
  const uuid = crypto.randomUUID()

  const newPlayer: Player = {
    id: uuid,
    name: username,

    // Store the WebSocket on the player: this "tethers" identity -> connection
    _connection: ws
  }

  // From now on: find player by id, message them via player._connection
  activePlayers.set(newPlayer.id, newPlayer)

  // WebSockets send strings/buffers, so we JSON.stringify objects
  const welcomeMessage: ServerEvent = {
    type: 'server_message',
    message: `Welcome, ${newPlayer.name}`
  }
  newPlayer._connection.send(JSON.stringify(welcomeMessage))

  const playerJoinedMessage: ServerEvent = {
    type: 'player_joined',
    message: `${newPlayer.name} has joined the game!`
  }
  broadcast(playerJoinedMessage)

  // This fires when the tab closes, the user disconnects, or the connection drops
  // The callback still "remembers" newPlayer (same connection, same player)
  ws.on('close', () => {
    // The Map is keyed by id, so deleting by id removes them from our game state
    activePlayers.delete(newPlayer.id)

    console.log(`${newPlayer.name} disconnected`)

    const playerLeftMessage: ServerEvent = {
      type: 'player_left',
      message: `${newPlayer.name} has left the game`
    }
    broadcast(playerLeftMessage)
  })
})


// Send a message to every currently connected player
function broadcast(message: ServerEvent) {
  activePlayers.forEach((player) => {
    player._connection.send(JSON.stringify(message))
  })
}
