
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/user.model');

// Verify JWT and authenticate the current user
const authenticate = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                statusCode: 401,
                data: null,
                message: 'Authentication token required'
            });
        }

        const token = authorization.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                statusCode: 401,
                data: null,
                message: 'Authentication token required'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }

        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return res.status(401).json({
                statusCode: 401,
                data: null,
                message: 'Invalid or expired authentication token'
            });
        }

        // Validate the token payload and MongoDB user ID
        if (
            !decoded ||
            typeof decoded !== 'object' ||
            typeof decoded.userId !== 'string' ||
            !mongoose.isValidObjectId(decoded.userId)
        ) {
            return res.status(401).json({
                statusCode: 401,
                data: null,
                message: 'Invalid authentication token'
            });
        }

        // Retrieve the current user from MongoDB
        const user = await User.findById(decoded.userId);

        if (!user || !user.active) {
            return res.status(401).json({
                statusCode: 401,
                data: null,
                message: 'User account is unavailable'
            });
        }

        // Attach current database user information to the request
        req.user = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            active: user.active
        };

        next();
    } catch (error) {
        next(error);
    }
};

// Authorize users based on their current database role
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                statusCode: 401,
                data: null,
                message: 'Authentication required'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                statusCode: 403,
                data: null,
                message: 'You do not have permission to access this resource'
            });
        }

        next();
    };
};

module.exports = {
    authenticate,
    authorize
};
