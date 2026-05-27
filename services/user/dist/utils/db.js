import mongoose from "mongoose";
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            dbName: "blog"
        });
    }
    catch (err) {
        console.error("Error connecting to MongoDB:", err);
    }
};
export default connectDB;
