"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = void 0;
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const blog_1 = __importDefault(require("./routes/blog"));
const redis_1 = require("redis");
dotenv_1.default.config();
const PORT = process.env.PORT;
const app = (0, express_1.default)();
exports.redisClient = (0, redis_1.createClient)({
    url: process.env.REDIS_URL,
});
exports.redisClient
    .connect()
    .then(() => console.log("Connected to redis"))
    .catch(console.error);
app.use(express_1.default.json());
app.use((0, cors_1.default)());
app.use('/api/v1', blog_1.default);
app.listen(PORT, () => {
    console.log(`Blog Server Started at ${PORT}`);
});
