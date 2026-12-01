import { createRoom, getRoom, joinRoom, sessionPlayer } from '../services/roomService.js';
import { publicRoom } from '../utils/gameConstants.js';
const session = req => req.headers.authorization?.replace('Bearer ', '');
const reply = (res, room, player) => res.status(200).json({ room: publicRoom(room), sessionToken: player.sessionToken, playerId: player.id });
export const create = (req, res, next) => { try { const { room, player } = createRoom(req.body); res.status(201); reply(res, room, player); } catch (e) { next(e); } };
export const join = (req, res, next) => { try { const { room, player } = joinRoom(req.body); reply(res, room, player); } catch (e) { next(e); } };
export const read = (req, res, next) => { try { const room = getRoom(req.params.code); const player = sessionPlayer(room, session(req)); reply(res, room, player); } catch (e) { next(e); } };
