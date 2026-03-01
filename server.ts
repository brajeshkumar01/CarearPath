import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { db, initDb } from './src/db/index.js';
import authRoutes from './src/server/routes/auth.js';
import careerRoutes from './src/server/routes/careers.js';
import assessmentRoutes from './src/server/routes/assessment.js';
import adminRoutes from './src/server/routes/admin.js';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load environment variables from .env in development
dotenv.config();
async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database
  try {
    initDb();
  } catch (err) {
    console.error('Failed to initialize database:', err);
  }

  app.use(express.json());
  app.use(cookieParser());
  app.use(cors());

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/careers', careerRoutes);
  app.use('/api/assessment', assessmentRoutes);
  app.use('/api/admin', adminRoutes);

  // API 404 Handler
  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'API route not found' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  try {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer().catch(err => {
  console.error('Unhandled server error:', err);
  process.exit(1);
});
