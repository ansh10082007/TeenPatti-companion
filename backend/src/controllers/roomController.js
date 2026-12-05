import {
  createRoom,
  getRoom,
  joinRoom,
  sessionPlayer,
} from '../services/roomService.js';
import { publicRoom } from '../utils/gameConstants.js';

const getSessionToken = (req) => {
  const authHeader = req.headers.authorization;
  return authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
};

const sendRoomResponse = (res, room, player, statusCode = 200) => {
  return res.status(statusCode).json({
    room: publicRoom(room),
    sessionToken: player.sessionToken,
    playerId: player.id,
  });
};

export const create = (req, res, next) => {
  try {
    const { room, player } = createRoom(req.body);
    sendRoomResponse(res, room, player, 201);
  } catch (err) {
    next(err);
  }
};

export const join = (req, res, next) => {
  try {
    const { room, player } = joinRoom(req.body);
    sendRoomResponse(res, room, player);
  } catch (err) {
    next(err);
  }
};

export const read = (req, res, next) => {
  try {
    const room = getRoom(req.params.code);
    const token = getSessionToken(req);
    const player = sessionPlayer(room, token);
    sendRoomResponse(res, room, player);
  } catch (err) {
    next(err);
  }
};