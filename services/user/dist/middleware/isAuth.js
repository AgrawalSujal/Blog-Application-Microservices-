import jwt from 'jsonwebtoken';
const isAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({ message: "Please Login , Token Not Available" });
            return;
        }
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded || !decoded.user) {
            res.status(401).json({ message: "Invalid Token" });
            return;
        }
        req.user = decoded.user;
        next();
    }
    catch (err) {
        console.log("JWT verification error: ", err);
        res.status(401).json({
            message: "Please Login - Jwt error",
        });
    }
};
export default isAuth;
