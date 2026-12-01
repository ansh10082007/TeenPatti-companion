import crypto from 'crypto';
export const id = () => crypto.randomUUID();
export const token = () => crypto.randomBytes(32).toString('hex');
export const roomCode = () => `TTP-${crypto.randomInt(1000, 10000)}`;
