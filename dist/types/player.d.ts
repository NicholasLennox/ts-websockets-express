import { WebSocket } from 'ws';
export interface Player {
    id: PlayerID;
    name: string;
    _connection: WebSocket;
}
export type PlayerID = string;
//# sourceMappingURL=player.d.ts.map