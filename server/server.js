const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize, connectDB } = require('./config/db');

// Ensuring all tables and relationships are created when the database syncs
const User = require('./models/User');
const Quest = require('./models/Quest');
const TaskHistory = require('./models/TaskHistory');
const Reflection = require('./models/Reflection');
const Streak = require('./models/Streak');

// Import route handlers for each feature
const authRoutes = require('./routes/authRoutes');
const questRoutes = require('./routes/questRoutes');
const reflectionRoutes = require('./routes/reflectionRoutes');
const streakRoutes = require('./routes/streakRoutes');
const taskHistoryRoutes = require('./routes/taskHistoryRoutes');
const adaptiveRoutes = require('./routes/adaptiveRoutes');

const app = express();

// CORS middleware — allows the frontend (React) to communicate with the backend
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}));

// Parse incoming JSON request bodies so we can access req.body
app.use(express.json());

// Mount route handlers — each route group is prefixed with its API path
app.use('/api/auth', authRoutes);           // Registration, login, profile
app.use('/api/quests', questRoutes);         // Quest and status updates
app.use('/api/reflections', reflectionRoutes); // Reflection creation and retrieval
app.use('/api/streaks', streakRoutes);       // Streak data retrieval
app.use('/api/task-history', taskHistoryRoutes); // Task history logs
app.use('/api/adaptive', adaptiveRoutes);    // Adaptive difficulty recommendations

// Simple health check endpoint to verify the API is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'Focus Quest API is running 🚀' });
});

const PORT = process.env.PORT || 5000;

// Start the server — connects to the database first, then syncs models, then listens
const startServer = async () => {
  await connectDB();
  await sequelize.sync({ alter: true });
  console.log('✅ Database synced. All tables created.');

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();