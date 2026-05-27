import express from "express";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "./utils/db.js";
import userRoutes from "./routes/user.js";
import cors from "cors";

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
})

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors(
    {
        origin: "http://localhost:3000",
        credentials: true,
    }
));

connectDB();

app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.use('/api/v1', userRoutes);


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});