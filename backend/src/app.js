import express from 'express';
import cors from 'cors';

import roomRoutes from './routes/roomRoutes.js';

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();

// Middleware
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// Routes
app.get('/api/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use('/api/rooms', roomRoutes);

// Global Error Handler
app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || err.status || 400;
  res.status(statusCode).json({
    error: err.message || 'Something went wrong.',
  });
});

export default app;