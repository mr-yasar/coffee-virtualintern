import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

// Route files
import coffeeRoutes from './routes/coffeeRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';

dotenv.config();

// Connect to Database (will fall back to in-memory if MongoDB is not running)
connectDB();

const app = express();
const server = http.createServer(app);

// Enable CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// Body parser
app.use(express.json());

// Socket.io integration
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Store io on app so controllers can access it
app.set('io', io);

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// Mount API routes
app.use('/api/coffees', coffeeRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/feedback', feedbackRoutes);

// Health check route
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    mode: global.dbConnected ? 'MongoDB' : 'In-Memory Demo',
    message: 'Smart Campus Coffee System Backend is operating.'
  });
});

// Serve frontend in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

const PORT = parseInt(process.env.PORT) || 5000;

server.listen(PORT, () => {
  console.log('');
  console.log('==================================================');
  console.log(`  ☕ Sathyabama Cafe Backend running on port ${PORT}`);
  console.log(`  Mode: ${global.dbConnected ? '🍃 MongoDB Connected' : '💾 In-Memory Demo Mode'}`);
  console.log(`  API: http://localhost:${PORT}/api/status`);
  console.log('==================================================');
  console.log('');
});

// Handle port already in use gracefully
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log('');
    console.log('==================================================');
    console.log(`  ⚠️  Port ${PORT} is already in use!`);
    console.log(`  Fix: Change PORT in backend/.env to another value`);
    console.log(`  e.g. PORT=3001`);
    console.log('==================================================');
    console.log('');
    process.exit(1);
  } else {
    throw err;
  }
});
