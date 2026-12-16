const path = require('path');
const dotenv = require('dotenv');

// Load backend/.env before importing local modules so all modules see env vars
const envResult = dotenv.config({ path: path.join(__dirname, '.env') });
if (envResult.error) {
  console.warn(`Warning: Could not load ${path.join(__dirname, '.env')} (${envResult.error.message})`);
}
if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET is not set. Authentication endpoints will fail until backend/.env is saved and the server is restarted.');
}

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Connect to MongoDB
connectDB();

// Safe CORS configuration
const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    'https://streamify-frontend-ashy.vercel.app',
    'https://streamify-frontend-8pwy4l3v3-vayalpatibhanuvardhanreddy-cpu.vercel.app',
    'http://localhost:5173',
    ...envOrigins,
  ])
);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header (e.g., server-to-server, curl, health checks)
    if (!origin) {
      return callback(null, true);
    }
    const normalizedOrigin = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'Streamify API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/movies', require('./routes/movieRoutes'));
app.use('/api/series', require('./routes/seriesRoutes'));
app.use('/api/watchlist', require('./routes/watchlistRoutes'));
app.use('/api/profiles', require('./routes/profileRoutes'));
app.use('/api/history', require('./routes/historyRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// 404 & Error middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Streamify backend running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
