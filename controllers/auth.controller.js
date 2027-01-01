
const authService = require('../services/auth.service');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Name, email and password are required'
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (normalizedName.length < 2 || normalizedName.length > 100) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Name must be between 2 and 100 characters'
            });
        }

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Please provide a valid email address'
            });
        }

        if (password.length < MIN_PASSWORD_LENGTH) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Password must be at least 8 characters'
            });
        }

        if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Password must not exceed 72 bytes'
            });
        }

        const user = await authService.register({
            name: normalizedName,
            email: normalizedEmail,
            password
        });

        return res.status(201).json({
            statusCode: 201,
            data: { user },
            message: 'User registered successfully'
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Please provide a valid email address'
            });
        }

        if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
            return res.status(400).json({
                statusCode: 400,
                data: null,
                message: 'Invalid email or password'
            });
        }

        const result = await authService.login({
            email: normalizedEmail,
            password
        });

        return res.status(200).json({
            statusCode: 200,
            data: result,
            message: 'Login successful'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login
};
