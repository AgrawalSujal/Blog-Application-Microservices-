"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startCacheConsumer = void 0;
const server_1 = require("../server");
const db_1 = require("./db");
const amqplib_1 = __importDefault(require("amqplib"));
const startCacheConsumer = async () => {
    try {
        const connection = await amqplib_1.default.connect({
            protocol: 'amqp',
            hostname: process.env.RABBITMQ_HOST,
            port: 5672,
            username: process.env.RABBITMQ_USER,
            password: process.env.RABBITMQ_PASSWORD,
        });
        const channel = await connection.createChannel();
        const queueName = 'cache_invalidation';
        await channel.assertQueue(queueName, { durable: true });
        channel.consume(queueName, async (msg) => {
            if (msg !== null) {
                try {
                    const message = JSON.parse(msg.content.toString());
                    console.log("📩 Blog service recieved cache invalidation message", message);
                    if (message.action === 'invalidateCache') {
                        for (const key of message.keys) {
                            // Invalidate the cache by deleting the key from Redis
                            const keys = await server_1.redisClient.keys(key);
                            if (keys.length > 0) {
                                await server_1.redisClient.del(keys);
                                console.log(`✅ Cache invalidated for key pattern: ${key}`);
                                const category = "";
                                const searchQuery = "";
                                const cacheKey = `blogs:${searchQuery}:${category}`;
                                const blogs = await (0, db_1.sql) `SELECT * FROM blogs ORDER BY create_at DESC`;
                                await server_1.redisClient.set(cacheKey, JSON.stringify(blogs), {
                                    EX: 3600,
                                });
                                console.log("🔄️ Cache rebuilt with key:", cacheKey);
                            }
                        }
                    }
                    // Process the cache invalidation message
                    channel.ack(msg);
                }
                catch (err) {
                    console.error("❌ Error processing cache invalidation in blog service:", err);
                    channel.nack(msg, false, true);
                }
            }
        });
    }
    catch (err) {
        console.error("Error starting cache consumer:", err);
    }
};
exports.startCacheConsumer = startCacheConsumer;
