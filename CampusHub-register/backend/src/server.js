import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeEmailService } from './services/NotificationService.js';
import eventsRouter from './routes/events.js';
import studentsRouter from './routes/students.js';
import authRouter from './routes/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/events', eventsRouter);
app.use('/api/students', studentsRouter);
app.use('/api/auth', authRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize email service and start server
const startServer = async () => {
  try {
    await initializeEmailService();
    
    app.listen(PORT, () => {
      console.log(`CampusHub API server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
