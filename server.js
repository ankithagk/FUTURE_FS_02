const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { initDatabase } = require('./db/sqlite');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize SQLite database
async function startServer() {
  try {
    await initDatabase();
    console.log('SQLite database initialized');

    // Routes
    app.use('/api/auth', require('./routes/auth'));
    app.use('/api/leads', require('./routes/leads'));

    // Basic route
    app.get('/api', (req, res) => {
      res.json({
        success: true,
        message: 'CRM Lead Management API is running',
        endpoints: {
          auth: '/api/auth',
          leads: '/api/leads'
        }
      });
    });

    // 404 handler
    app.use((req, res) => {
      res.status(404).json({ success: false, message: 'Route not found' });
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
