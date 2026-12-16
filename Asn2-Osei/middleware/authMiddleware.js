const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            success: false,
            error: "Server authentication configuration is missing"
        });
    }

    // Get authorization header
    const authHeader = req.headers.authorization;

    // Check for Bearer token
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            error: "Authentication required. Please provide a Bearer token."
        });
    }

    // Extract token
    const token = authHeader.substring(7).trim();

    if (!token) {
        return res.status(401).json({
            success: false,
            error: "Authentication token is missing"
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.userId) {
            return res.status(401).json({
                success: false,
                error: "Invalid authentication token"
            });
        }

        // Attach authenticated user ID
        req.userId = decoded.userId;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            error: "Invalid or expired authentication token"
        });
    }
};

module.exports = authMiddleware;