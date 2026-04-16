import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import websiteRoutes from './routes/website.routes.js';
import authRoutes from './routes/auth.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import { errorHandler } from './middleware/error.middleware.js';
import { rateLimiter } from './middleware/rateLimit.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

// ─── CORS 
// ──────────────────────────────────────────────────────────────────
// ─── CORS ──────────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  console.log('👉 Origin:', req.headers.origin);
  next();
});

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

const corsOptions = {
  origin(origin, cb) {
    if (!origin) return cb(null, true);

    // ✅ Allow exact env origins
    if (allowedOrigins.includes(origin)) {
      return cb(null, true);
    }

    // ✅ Allow all Vercel deployments (preview + production)
    if (origin.endsWith('.vercel.app')) {
      return cb(null, true);
    }

    console.log('❌ CORS blocked:', origin);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));           // explicit preflight handler

// ─── Middleware ────────────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use('/api/', rateLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/websites', websiteRoutes);
app.use('/api/upload', uploadRoutes);

// Health check — Render uses this to confirm the service is alive
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', env: process.env.NODE_ENV, ts: new Date().toISOString() })
);

// ─── Fallbacks ────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);

// Bind to 0.0.0.0 — required for Render and any containerised host
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀  Server on port ${PORT}  [${process.env.NODE_ENV || 'development'}]`);
  console.log(`🌍  Allowed origins: ${allowedOrigins.join(' | ')}`);
});
