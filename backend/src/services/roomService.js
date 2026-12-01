import { id, roomCode, token } from '../utils/generateRoomCode.js';
import { PLAYER_STATUS, ROOM_STATUS } from '../utils/gameConstants.js';

const rooms = new Map();
export function getRoom(code) { return rooms.get(code?.toUpperCase()); }
export function createRoom({ name, startingBalance, maxPlayers, bootAmount }) {
  let code; do { code = roomCode(); } while (rooms.has(code));
  const player = { id: id(), name: cleanName(name), balance: Number(startingBalance), isHost: true, sessionToken: token(), status: PLAYER_STATUS.BLIND, connected: false };
  const room = { code, startingBalance: Number(startingBalance), maxPlayers: Number(maxPlayers), bootAmount: Number(bootAmount), status: ROOM_STATUS.LOBBY, hostId: player.id, players: [player], activity: [{ text: `${player.name} created the room`, at: Date.now() }], game: null };
  rooms.set(code, room); return { room, player };
}
export function joinRoom({ code, name }) {
  const room = getRoom(code); if (!room) throw Error('Room not found. Check the code and try again.');
  if (room.status !== ROOM_STATUS.LOBBY) throw Error('This game has already started.');
  if (room.players.length >= room.maxPlayers) throw Error('This room is full.');
  const playerName = cleanName(name);
  if (room.players.some(p => p.name.toLowerCase() === playerName.toLowerCase())) throw Error('That display name is already in use in this room.');
  const player = { id: id(), name: playerName, balance: room.startingBalance, isHost: false, sessionToken: token(), status: PLAYER_STATUS.BLIND, connected: false };
  room.players.push(player); room.activity.unshift({ text: `${player.name} joined the room`, at: Date.now() }); return { room, player };
}
export function cleanName(value) { const name = String(value || '').trim().replace(/\s+/g, ' '); if (name.length < 2 || name.length > 20) throw Error('Use a display name between 2 and 20 characters.'); return name; }
export function sessionPlayer(room, sessionToken) { const player = room?.players.find(p => p.sessionToken === sessionToken); if (!player) throw Error('Your anonymous session is not valid for this room.'); return player; }
