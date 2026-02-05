const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const config = require('./config');
const { testConnection } = require('./config/database');
const { errorHandler, notFoundHandler } = require('./middleware');

// Import route modules
const authRoutes = require('./modules/auth/auth.routes');
const adminRoutes = require('./modules/admin/admin.routes');
const doctorRoutes = require('./modules/doctor/doctor.routes');
const receptionistRoutes = require('./modules/receptionist/receptionist.routes');
const labRoutes = require('./modules/lab/lab.routes');
const patientRoutes = require('./modules/patient/patient.routes');
const publicRoutes = require('./modules/public/public.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: config.cors.origins,
        credentials: true,
    })
);

// Rate limiting
const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests, please try again later.',
        },
    },
});
app.use('/api', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
if (config.nodeEnv === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '..', config.upload.dir)));

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Hospital Management System API is running',
        timestamp: new Date().toISOString(),
        environment: config.nodeEnv,
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/receptionist', receptionistRoutes);
app.use('/api/lab', labRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
    // Test database connection
    const dbConnected = await testConnection();
    if (!dbConnected) {
        console.error('Failed to connect to database. Exiting...');
        process.exit(1);
    }

    app.listen(config.port, () => {
        console.log(`
╔════════════════════════════════════════════════════════════════╗
║     🏥 Smart Hospital Management System API                    ║
║     ──────────────────────────────────────────────────────     ║
║     Server running on: http://localhost:${config.port}               ║
║     Environment: ${config.nodeEnv.padEnd(42)}║
║     Database: Connected ✅                                     ║
╚════════════════════════════════════════════════════════════════╝
    `);
    });
};

startServer();

module.exports = app;
