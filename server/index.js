import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './db/index.js';

import projectsRouter from './routes/projects.js';
import surveysRouter from './routes/surveys.js';
import complaintsRouter from './routes/complaints.js';
import analyticsRouter from './routes/analytics.js';
import demoRouter from './routes/demo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Initialize database schema and demo seed
initializeDatabase();

// Connect API routes
app.use('/api/projects', projectsRouter);
app.use('/api/surveys', surveysRouter);
app.use('/api/complaints', complaintsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/demo', demoRouter);

// Simple healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'JanVoice Backend', timestamp: new Date().toISOString() });
});

// Serve static frontend build if dist exists
const clientDist = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Catch-all route for Single Page Application
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(clientDist, 'index.html'));
    }
    next();
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ success: false, error: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`JanVoice Server listening on http://localhost:${PORT}`);
});

export default app;
