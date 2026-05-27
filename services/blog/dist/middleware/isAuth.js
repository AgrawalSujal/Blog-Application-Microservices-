"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const isAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer")) {
            res.status(401).json({
                message: "Please Login - No auth header"
            });
            return;
        }
        const token = authHeader.split(" ")[1];
        const jwtSecret = process.env.JWT_SECRET || process.env.JWT_TOKEN;
        if (!jwtSecret) {
            res.status(500).json({
                message: "Server misconfigured: missing JWT_TOKEN",
            });
            return;
        }
        const verifyToken = jsonwebtoken_1.default.verify(token, jwtSecret);
        if (!verifyToken || !verifyToken.user) {
            res.status(401).json({
                message: "Invalid token",
            });
            return;
        }
        req.user = verifyToken.user;
        next();
    }
    catch (err) {
        console.log("JWT verification error: ", err);
        res.status(401).json({
            message: "Please Login - Jwt error",
        });
    }
    ;
};
exports.isAuth = isAuth;
