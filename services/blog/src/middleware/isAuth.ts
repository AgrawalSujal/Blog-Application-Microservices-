import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv"

dotenv.config()

interface IUser extends Document {
    _id: string;
    name: string;
    email: string;
    image: string;
    instagram: string;
    facebook: string;
    linkedin: string;
    bio: string;
}

export interface AuthenticatedRequest extends Request {
    user?: IUser | null
}

export const isAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith("Bearer")) {
            res.status(401).json({
                message: "Please Login - No auth header"
            })
            return
        }
        const token = authHeader.split(" ")[1]
        const jwtSecret = process.env.JWT_SECRET || process.env.JWT_TOKEN
        if (!jwtSecret) {
            res.status(500).json({
                message: "Server misconfigured: missing JWT_TOKEN",
            });
            return;
        }

        const verifyToken = jwt.verify(token, jwtSecret) as JwtPayload
        if (!verifyToken || !verifyToken.user) {
            res.status(401).json({
                message: "Invalid token",
            });
            return;
        }

        req.user = verifyToken.user;
        next();
    } catch (err) {
        console.log("JWT verification error: ", err);
        res.status(401).json({
            message: "Please Login - Jwt error",
        });
    };

}