import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import sql from './utils/db.js';
import { v2 as cloudinary } from "cloudinary";
import authRoutes from './routes/author.js';
import { connectRabbitMQ } from './utils/rabbitmq.js';

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});


const app = express();

app.use(cors());

connectRabbitMQ();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function initDB() {
    try {
        await sql`
        CREATE TABLE IF NOT EXISTS blogs(
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description VARCHAR(255) NOT NULL,
        blogcontent TEXT NOT NULL,
        image VARCHAR(255) NOT NULL,
        category VARCHAR(255) NOT NULL,
        author VARCHAR(255) NOT NULL,
        create_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        `;

        await sql`
        CREATE TABLE IF NOT EXISTS comments(
        id SERIAL PRIMARY KEY,
        comment VARCHAR(255) NOT NULL,
        userid VARCHAR(255) NOT NULL,
        username VARCHAR(255) NOT NULL,
        blogid VARCHAR(255) NOT NULL,
        create_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        `;

        await sql`
        CREATE TABLE IF NOT EXISTS savedblogs(
        id SERIAL PRIMARY KEY,
        userid VARCHAR(255) NOT NULL,
        blogid VARCHAR(255) NOT NULL,
        create_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        `;

        const [{ count: blogCount }] = await sql`SELECT COUNT(*) FROM blogs`;
        if (Number(blogCount) === 0) {
            await sql`
            INSERT INTO blogs (title, description, blogcontent, image, category, author) VALUES
            ('Practical AI in 2026', 'Tools that help small teams ship faster.', 'AI tools are everywhere, but only a few deliver measurable results. This post covers testing, docs, and data exploration workflows that improve delivery without extra overhead.', 'https://example.com/images/ai-2026.jpg', 'Tech', 'Sujal Singal'),
            ('Startup Ops Playbook', 'Lightweight habits for predictable delivery.', 'A simple weekly cadence, release checklist, and small retrospectives keep a tiny team aligned and shipping consistently.', 'https://example.com/images/startup-ops.jpg', 'Business', 'Sujal Singal'),
            ('Healthy Habits for Developers', 'Avoid burnout with simple routines.', 'Short breaks, focused blocks, and realistic goals help sustain productivity while keeping stress low.', 'https://example.com/images/healthy-habits.jpg', 'Lifestyle', 'Sujal Singal'),
            ('The Science of Sleep', 'Why sleep timing matters.', 'Sleep quality depends on timing, light exposure, and a reliable wind-down routine. Try a two-week experiment and track changes.', 'https://example.com/images/sleep-science.jpg', 'Health', 'Sujal Singal'),
            ('Weekend Travel on a Budget', 'Three-day trips under $200.', 'Pick a close destination, plan transport early, and focus on a few experiences to keep costs low while still enjoying the trip.', 'https://example.com/images/budget-travel.jpg', 'Travel', 'Sujal Singal');
            `;
        }

        const [{ count: commentCount }] = await sql`SELECT COUNT(*) FROM comments`;
        if (Number(commentCount) === 0) {
            await sql`
            INSERT INTO comments (comment, userid, username, blogid) VALUES
            ('Great breakdown, very practical.', 'user_001', 'Aman', '1'),
            ('The checklist idea is solid.', 'user_002', 'Riya', '2'),
            ('I will try the two-week sleep experiment.', 'user_003', 'Neha', '4'),
            ('These tips are easy to follow.', 'user_004', 'Karan', '3'),
            ('Budget travel section is super helpful.', 'user_005', 'Ishita', '5');
            `;
        }

        const [{ count: savedCount }] = await sql`SELECT COUNT(*) FROM savedblogs`;
        if (Number(savedCount) === 0) {
            await sql`
            INSERT INTO savedblogs (userid, blogid) VALUES
            ('user_001', '1'),
            ('user_002', '2'),
            ('user_003', '4'),
            ('user_004', '3'),
            ('user_005', '5');
            `;
        }

        console.log("database initialized successfully");
    } catch (error) {
        console.error('Error connecting to the database:', error);
    }
}

app.get('/api/blog', (req, res) => {
    res.json({ message: 'Welcome to the Blog API!' });
});

app.use('/api/v1', authRoutes)

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Unhandled error:", err);
    const message = err instanceof Error ? err.message : "Internal Server Error";
    res.status(500).json({ message });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Author API server is running on port ${PORT}`);
    initDB();
});