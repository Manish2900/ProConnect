/**
 * ProConnect Backend — Entry Point
 * Modular monolith: all modules mounted under a single Express app.
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

// Load env first (before any other config)
const config = require('./config/env');
const { connectRedis } = require('./config/redis');

// Middleware
const requestLogger = require('./middleware/requestLogger');
const sessionAuth = require('./middleware/sessionAuth');
const errorHandler = require('./middleware/errorHandler');

// Module routes
const intakeRoutes = require('./modules/intake/intake.routes');
const roadmapRoutes = require('./modules/roadmap/roadmap.routes');
const aiRoutes = require('./modules/ai/ai.routes');
const lawyerRoutes = require('./modules/lawyer/lawyer.routes');
const pdfRoutes = require('./modules/pdf/pdf.routes');

const app = express();

// ─── Global Middleware ──────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: config.nodeEnv === 'production'
    ? ['https://proconnect.in']
    : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger());

// Ensure upload directory exists
const uploadDir = path.resolve(config.upload.dir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ─── Health Check (before session middleware) ───────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'proconnect-backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    modules: ['intake', 'roadmap', 'ai', 'lawyer', 'pdf'],
  });
});

// ─── Module Routes ──────────────────────────────────────────────
app.use('/intake', intakeRoutes);
app.use('/roadmap', roadmapRoutes);
app.use('/ai', aiRoutes);
app.use('/lawyer', lawyerRoutes);
app.use('/pdf', pdfRoutes);

// ─── 404 Handler ────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route not found: ${req.method} ${req.originalUrl}`,
      statusCode: 404,
      availableEndpoints: {
        intake: ['POST /intake/categories', 'POST /intake/start'],
        roadmap: ['POST /roadmap/next', 'POST /roadmap/back', 'GET /roadmap/progress/:caseId'],
        ai: ['POST /ai/consult'],
        lawyer: ['POST /lawyer/verify'],
        pdf: ['POST /pdf/upload', 'GET /pdf/status/:id', 'GET /pdf/result/:id'],
        system: ['GET /health'],
      },
    },
  });
});

// ─── Global Error Handler ───────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ───────────────────────────────────────────────
async function start() {
  // Try to connect to Redis (non-fatal if unavailable)
  const redisClient = await connectRedis();

  // Set up session middleware with Redis client (or null for in-memory)
  app.use(sessionAuth(redisClient));

  app.listen(config.port, () => {
    console.log(`
╔══════════════════════════════════════════════════════╗
║                                                      ║
║   🏛️  ProConnect Backend v1.0.0                       ║
║   ───────────────────────────────────                ║
║   Port:        ${String(config.port).padEnd(38)}║
║   Environment: ${config.nodeEnv.padEnd(38)}║
║   Redis:       ${(redisClient ? 'Connected' : 'Unavailable (in-memory sessions)').padEnd(38)}║
║                                                      ║
║   Modules:                                           ║
║   ├─ Intake     → /intake/*                          ║
║   ├─ Roadmap    → /roadmap/*                         ║
║   ├─ AI         → /ai/*                              ║
║   ├─ Lawyer     → /lawyer/*                          ║
║   └─ PDF        → /pdf/*                             ║
║                                                      ║
║   Health: http://localhost:${config.port}/health${' '.repeat(Math.max(0, 22 - String(config.port).length))}║
║                                                      ║
╚══════════════════════════════════════════════════════╝
    `);
  });
}

start();

module.exports = app;
