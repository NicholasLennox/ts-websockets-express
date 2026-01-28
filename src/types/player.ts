import { WebSocket } from 'ws' // So it doesnt assume globalThis.WebSocket (the browser API)

// A Player represents a connected user on the server.
// This is our domain object, not the WebSocket itself.
export interface Player {
    id: PlayerID
    name: string

    // The live WebSocket connection for this player.
    // This is how we talk back to them.
    _connection: WebSocket
}

/*
  Still just a string, but giving it a name adds meaning.
  This represents identity, not data.

  Modeling identity explicitly is a small step toward
  domain-focused design - it helps systems evolve cleanly.
*/
export type PlayerID = string


