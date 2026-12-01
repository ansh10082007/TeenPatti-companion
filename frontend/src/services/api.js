import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
export const createRoom = data => api.post('/rooms', data).then(r => r.data);
export const joinRoom = data => api.post('/rooms/join', data).then(r => r.data);
export const getRoom = (code, token) => api.get(`/rooms/${code}`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.data);
