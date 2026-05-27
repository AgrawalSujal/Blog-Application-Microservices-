import amqp from 'amqplib';

let channel: amqp.Channel;

export const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect({
            protocol: 'amqp',
            hostname: 'localhost',
            port: 5672,
            username: 'guest',
            password: 'guest'
        });
        channel = await connection.createChannel();
        console.log('✅Connected to RabbitMQ');
    } catch (error) {
        console.error('❌Error connecting to RabbitMQ:', error);
    }
}

export const publishToQueue = async (queue: string, message: any) => {
    if (!channel) {
        console.error('❌RabbitMQ channel is not initialized');
        return;
    }

    try {
        await channel.assertQueue(queue, { durable: true });
        channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
        console.log(`✅Message published to queue "${queue}":`, message);
    } catch (error) {
        console.error('❌Error publishing to RabbitMQ:', error);
    }
}

export const invalidateCacheJob = async (cacheKeys: string[]) => {
    try {
        const message = {
            action: "invalidateCache",
            keys: cacheKeys,
        };

        await publishToQueue("cache-invalidation", message);

        console.log("✅ Cache invalidation job published to Rabbitmq");
    } catch (error) {
        console.error("❌ Failed to Publish cache on Rabbitmq", error);
    }
}