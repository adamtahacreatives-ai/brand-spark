'use strict';

/* ============================================================
   BRAND BRIEF — server.js
   Express API · static frontend · secure email via env vars
   ============================================================ */

const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const path      = require('path');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const submitRoute = require('./routes/submit');
const { getEmailConfigStatus } = require('./utils/config');

const app  = express();
const PORT = process.env.PORT || 3000; 

/* ── SECURITY ─────────────────────────────────────────────── */
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc:  ["'self'"],
      scriptSrc:   ["'self'"],
      styleSrc:    ["'self'", 'https://fonts.googleapis.com', "'unsafe-inline'"],
      fontSrc:     ["'self'", 'https://fonts.gstatic.com'],
      imgSrc:      ["'self'", 'data:'],
      connectSrc:  ["'self'"],
      objectSrc:   ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
}));

/* ── CORS ─────────────────────────────────────────────────── */
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || origin === 'null' || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return cb(null, true);
    }
    cb(new Error(`CORS: ${origin} not allowed`));
  },
  methods: ['POST', 'GET'],
  allowedHeaders: ['Content-Type'],
}));

/* ── RATE LIMITING ────────────────────────────────────────── */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      10,
  message:  { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders:   false,
});

/* ── BODY PARSING ─────────────────────────────────────────── */
app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: false, limit: '64kb' }));

/* ── STATIC FILES ─────────────────────────────────────────── */
app.use(express.static(path.join(__dirname, '..', 'frontend'), {
  maxAge: process.env.NODE_ENV === 'production' ? '7d' : '0',
}));

/* ── API ROUTES ───────────────────────────────────────────── */
app.use('/api/submit', limiter, submitRoute);

/* ── HEALTH CHECK ─────────────────────────────────────────── */
app.get('/api/health', (_req, res) => {
  const email = getEmailConfigStatus();
  res.json({
    status: 'ok',
    time:   new Date().toISOString(),
    email: {
      configured: email.configured,
      provider:   email.provider,
      adminEmail: email.adminEmail,
    },
  });
});

/* ── SPA FALLBACK ─────────────────────────────────────────── */
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

/* ── ERROR HANDLER ────────────────────────────────────────── */
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});

/* ── START ────────────────────────────────────────────────── */
if (process.env.VERCEL !== '1') {
  app.listen(PORT, () => {
    const email = getEmailConfigStatus();
    console.log(`Brand Brief server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    if (email.configured) {
      console.log(`Email: ${email.message} -> ${email.adminEmail}`);
    } else {
      console.warn(`Email: NOT CONFIGURED - ${email.message}`);
      console.warn('Fix: edit .env with real SMTP or Resend credentials (see SETUP-EMAIL.md)');
      if (process.env.NODE_ENV !== 'production') {
        console.warn('Dev mode: submissions will save to backend/data/submissions.json until email works.');
      }
    }
  });
}

module.exports = app;
