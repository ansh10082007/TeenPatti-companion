import 'dotenv/config'; import http from 'http'; import app from './app.js'; import { attachSocket } from './socket/socketServer.js';
const server = http.createServer(app); attachSocket(server, process.env.CLIENT_ORIGIN || 'http://localhost:5173'); const port = process.env.PORT || 5000; server.listen(port, () => console.log(`Teen Patti API on :${port}`));
