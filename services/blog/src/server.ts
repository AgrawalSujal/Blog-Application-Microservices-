import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import blogRoutes from './routes/blog'
import { createClient } from 'redis'

dotenv.config()

const PORT = process.env.PORT
const app = express()

export const redisClient = createClient({
    url: process.env.REDIS_URL,
});

redisClient
    .connect()
    .then(() => console.log("Connected to redis"))
    .catch(console.error);


app.use(express.json())
app.use(cors())

app.use('/api/v1', blogRoutes)

app.listen(PORT, () => {
    console.log(`Blog Server Started at ${PORT}`)
})