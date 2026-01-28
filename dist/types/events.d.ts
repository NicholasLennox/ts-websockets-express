export interface ServerEvent {
    type: EventType;
    message: string;
}
type EventType = 'player_joined' | 'server_message' | 'player_left';
export {};
//# sourceMappingURL=events.d.ts.map