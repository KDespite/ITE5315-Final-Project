const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Limit repeated registration attempts
const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        error: "Too many registration attempts. Please try again later."
    }
});

// Limit repeated login attempts
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        error: "Too many login attempts. Please try again later."
    }
});

// Register a new user
router.post("/register", registerLimiter, async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validate required fields
        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                error: "Username, email and password are required"
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanUsername.length < 3 || cleanUsername.length > 50) {
            return res.status(400).json({
                success: false,
                error: "Username must be between 3 and 50 characters"
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                error: "Please provide a valid email address"
            });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({
                success: false,
                error: "Password must be between 8 and 128 characters"
            });
        }

        // Check whether email already exists
        const existingUser = await User.findOne({ email: cleanEmail });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: "Email is already registered"
            });
        }

        // Hash password before storing it
        const passwordHash = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            username: cleanUsername,
            email: cleanEmail,
            passwordHash
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                error: "Email is already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                error: "Invalid registration information"
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            error: "Registration failed"
        });
    }
});

// Login an existing user
router.post("/login", loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                error: "Email and password are required"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                error: "Server authentication configuration is missing"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Explicitly retrieve password fields for authentication
        const user = await User.findOne({ email: cleanEmail })
            .select("+passwordHash +password");

        if (!user) {
            return res.status(401).json({
                success: false,
                error: "Invalid email or password"
            });
        }

        // Support both new and previously registered accounts
        const storedHash = user.passwordHash || user.password;

        if (!storedHash) {
            return res.status(401).json({
                success: false,
                error: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(password, storedHash);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                error: "Invalid email or password"
            });
        }

        // Upgrade an older account to the passwordHash field
        if (!user.passwordHash && user.password) {
            await User.updateOne(
                { _id: user._id },
                {
                    $set: { passwordHash: user.password },
                    $unset: { password: 1 }
                }
            );
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            error: "Login failed"
        });
    }
});

// Get the currently authenticated user
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("username email createdAt updatedAt");

        if (!user) {
            return res.status(404).json({
                success: false,
                error: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Authenticated user profile",
            user
        });

    } catch (error) {
        console.error("Profile error:", error);

        return res.status(500).json({
            success: false,
            error: "Unable to retrieve user profile"
        });
    }
});

// Keep the previous profile endpoint working
router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("username email createdAt updatedAt");

        if (!user) {
            return res.status(404).json({
                success: false,
                error: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Authenticated user profile",
            user
        });

    } catch (error) {
        console.error("Profile error:", error);

        return res.status(500).json({
            success: false,
            error: "Unable to retrieve user profile"
        });
    }
});

module.exports = router;