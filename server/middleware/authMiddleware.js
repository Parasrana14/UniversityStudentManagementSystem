
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify the user's authentication token
const protect = async (req, res, next) => {
    let token;

    try {
        const authorization = req.headers.authorization;

        if (
            authorization &&
            authorization.startsWith("Bearer ")
        ) {
            token = authorization.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({
                message: "Access denied. Please log in."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "The account associated with this token no longer exists."
            });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired authentication token."
        });
    }
};

// Restrict access based on user roles
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: "Authentication is required."
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "You do not have permission to perform this action."
            });
        }

        next();
    };
};

module.exports = {
    protect,
    authorize
};