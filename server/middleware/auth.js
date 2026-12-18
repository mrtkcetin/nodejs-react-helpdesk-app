const { answerRequest } = require("../utils/response");

const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
    let authHeader = req.headers.authorization;

    if (!authHeader) return answerRequest(res, 401, "Token missing");

    authHeader = authHeader.split(" ");

    if (authHeader[0] !== "Bearer" || !authHeader[1]) return answerRequest(res, 401, "Token missing");

    try {
        const decodedUser = jwt.verify(authHeader[1], process.env.JWT_SECRET);

        req.user = decodedUser;

        return next();
    } catch (error) {
        return answerRequest(res, 401, "Invalid or expired token");
    };
};

function requireAdmin(req, res, next) {
    if (req.user?.role !== "admin") return answerRequest(res, 403, "This account not allowed");
    else {
        return next();
    };
};

module.exports = {requireAuth, requireAdmin};