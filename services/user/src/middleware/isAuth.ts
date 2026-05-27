import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { IUser } from '../models/User.js';

export interface AuthenticatedRequest extends Request {
    user?: IUser | any;
}

const isAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ message: "Please Login , Token Not Available" });
            return;
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;

        if (!decoded || !decoded.user) {
            res.status(401).json({ message: "Invalid Token" });
            return;
        }

        req.user = decoded.user;
        next();

    } catch (err) {
        console.log("JWT verification error: ", err);
        res.status(401).json({
            message: "Please Login - Jwt error",
        });
    }
}

export default isAuth;