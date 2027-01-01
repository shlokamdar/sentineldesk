
const express = require('express');
const path = require('path');

const authRoutes = require('./routes/auth.routes');

const app = express();

// Parse incoming JSON requests
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'public')));

// Health-check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        statusCode: 200,
        data: {
            service: 'SentinelDesk API',
            status: 'running'
        },
        message: 'API is healthy'
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Handle unknown API routes
app.use('/api', (req, res) => {
    res.status(404).json({
        statusCode: 404,
        data: null,
        message: 'API endpoint not found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Application error:', err.message);

    res.status(err.status || 500).json({
        statusCode: err.status || 500,
        data: null,
        message: err.status && err.status < 500
            ? err.message
            : 'Internal server error'
    });
});

module.exports = app;
