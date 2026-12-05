import 'dotenv/config';
import http from 'http';

import app from './app.js';
import { attachSocket } from './socket/socketServer.js';

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const server = http.createServer(app);

attachSocket(server, CLIENT_ORIGIN);

server.listen(PORT, () => {
  console.log(`Teen Patti API listening on port ${PORT}`);
});