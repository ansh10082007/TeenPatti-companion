import { Server } from 'socket.io';
import { getRoom, sessionPlayer } from '../services/roomService.js';
import { startRound, see, bet, pack, hostAction, range } from '../services/gameService.js';
import { publicRoom } from '../utils/gameConstants.js';

export function attachSocket(server, origin) {
  const io = new Server(server, { cors: { origin, methods: ['GET', 'POST'] } });
  const update = room => io.to(room.code).emit('room:update', publicRoom(room));
  io.on('connection', socket => {
    socket.on('room:connect', ({ code, sessionToken }, done = () => {}) => { try { const room = getRoom(code); const player = sessionPlayer(room, sessionToken); player.connected = true; socket.data = { room, player }; socket.join(room.code); update(room); done({ ok: true, room: publicRoom(room), range: room.game ? range(room, player) : null }); } catch (e) { done({ ok: false, error: e.message }); } });
    const command = (fn) => (payload, done = () => {}) => { try { const { room, player } = socket.data; if (!room) throw Error('Connect to a room first.'); fn(room, player, payload || {}); update(room); done({ ok: true }); } catch (e) { done({ ok: false, error: e.message }); } };
    socket.on('game:start', command((r, p, x) => startRound(r, p, x.firstPlayerId)));
    socket.on('game:see', command((r, p) => see(r, p)));
    socket.on('game:bet', command((r, p, x) => bet(r, p, x.amount)));
    socket.on('game:pack', command((r, p) => pack(r, p)));
    socket.on('game:host', command((r, p, x) => hostAction(r, p, x.action, x)));
    socket.on('disconnect', () => { if (socket.data?.player) { socket.data.player.connected = false; update(socket.data.room); } });
  }); return io;
}
