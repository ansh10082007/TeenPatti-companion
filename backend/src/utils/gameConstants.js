export const PLAYER_STATUS = { BLIND: 'BLIND', SEEN: 'SEEN', PACKED: 'PACKED' };
export const ROOM_STATUS = { LOBBY: 'LOBBY', PLAYING: 'PLAYING', PAUSED: 'PAUSED', ENDED: 'ENDED' };
export const publicRoom = room => ({ ...room, players: room.players.map(({ sessionToken, ...player }) => player) });
