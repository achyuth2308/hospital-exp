const jwt = require('jsonwebtoken');
const config = require('../config');
const { ApiError } = require('../utils/ApiError');

/**
 * Authentication middleware - Verifies JWT token
 */
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new ApiError(401, 'Access token required');
        }

        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, config.jwt.secret);
            req.user = {
                id: decoded.userId,
                email: decoded.email,
                role: decoded.role,
            };
            next();
        } catch (jwtError) {
            if (jwtError.name === 'TokenExpiredError') {
                throw new ApiError(401, 'Token expired');
            }
            throw new ApiError(401, 'Invalid token');
        }
    } catch (error) {
        next(error);
    }
};

/**
 * Optional authentication - Sets user if token exists, continues otherwise
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            try {
                const decoded = jwt.verify(token, config.jwt.secret);
                req.user = {
                    id: decoded.userId,
                    email: decoded.email,
                    role: decoded.role,
                };
            } catch {
                // Token invalid, but optional so continue without user
            }
        }
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    authenticate,
    optionalAuth,
};
