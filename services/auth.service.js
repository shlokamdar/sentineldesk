
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const SALT_ROUNDS = 12;

const createPublicUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active
});

const register = async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
        const error = new Error('Email already registered');
        error.status = 409;
        throw error;
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    try {
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: passwordHash,
            role: 'Reporter',
            active: true
        });

        return createPublicUser(user);
    } catch (error) {
        // Handles concurrent registration attempts for the same email.
        if (error.code === 11000) {
            const duplicateError = new Error('Email already registered');
            duplicateError.status = 409;
            throw duplicateError;
        }

        throw error;
    }
};

const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail })
        .select('+password');

    if (!user) {
        const error = new Error('Invalid email or password');
        error.status = 401;
        throw error;
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches || !user.active) {
        const error = new Error('Invalid email or password');
        error.status = 401;
        throw error;
    }

    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }

    const token = jwt.sign(
        {
            userId: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );

    return {
        token,
        user: createPublicUser(user)
    };
};

module.exports = {
    register,
    login
};
