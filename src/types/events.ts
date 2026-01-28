// A message sent from the server to clients.
// This is pure data - no logic, no WebSocket knowledge.
export interface ServerEvent {
    type: EventType
    message: string
}

// We separate the event "kind" from the event structure.
//
// Why?
// - It keeps ServerEvent small and focused
// - It makes adding new event types easy
// - It gives TypeScript a closed set of allowed values
//
// If we add a new event later, we extend EventType,
// and TypeScript will help us update the rest of the code.
type EventType = 'player_joined' | 'server_message' | 'player_left'
