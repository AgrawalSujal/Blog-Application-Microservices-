import { AuthenticatedRequest } from "../middleware/isAuth.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import getBuffer from "../utils/dataUri.js";
import TryCatch from "../utils/TryCatch.js"
import jwt, { SignOptions } from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import axios from "axios";
import { oauth2client } from "../utils/GoogleConfig.js";

export const login = TryCatch(async (req, res) => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not set");
    }

    const signOptions: SignOptions = process.env.JWT_EXPIRES_IN
        ? { expiresIn: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"] }
        : {};

    const { code } = req.body;

    if (!code) {
        res.status(400).json({
            message: "Authorization code is required",
        });
        return;
    }

    const googleRes = await oauth2client.getToken(code);

    oauth2client.setCredentials(googleRes.tokens);

    const userRes = await axios.get(
        `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${googleRes.tokens.access_token}`
    );
    const { name, email, picture } = userRes.data;

    if (!name || !email || !picture) {
        return res.status(400).json({
            success: false,
            message: "Please provide all the required fields"
        })
    }

    let user = await User.findOne({ email });

    if (!user) {
        user = await User.create({
            name,
            email,
            image: picture
        })
    }

    const token = jwt.sign({ user }, jwtSecret, signOptions);
    res.status(200).json({
        success: true,
        message: "User logged in successfully",
        token,
        user
    })
})

export const myProfile = TryCatch(async (req: AuthenticatedRequest, res) => {
    const user = req.user;

    res.status(200).json({
        success: true,
        user
    })
})

export const getUserProfile = TryCatch(async (req, res) => {
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid user id",
        });
    }

    const user = await User.findById(userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        })
    }

    res.json(user)
});


export const updateUser = TryCatch(async (req: AuthenticatedRequest, res) => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not set");
    }

    const signOptions: SignOptions = process.env.JWT_EXPIRES_IN
        ? { expiresIn: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"] }
        : {};

    const { name, instagram, linkedIn, facebook, bio } = req.body;

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            name,
            instagram,
            linkedIn,
            facebook,
            bio
        },
        { new: true }
    )

    // regenerate token with updated user

    const token = jwt.sign({ user }, jwtSecret, signOptions)
    res.status(200).json({
        success: true,
        message: "User updated successfully",
        token,
        user
    })
});


export const updateProfilePicture = TryCatch(async (req: AuthenticatedRequest, res) => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not set");
    }

    const signOptions: SignOptions = process.env.JWT_EXPIRES_IN
        ? { expiresIn: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"] }
        : {};

    const file = req.file;

    if (!file) {
        return res.status(400).json({
            success: false,
            message: "PLease select a file"
        })
    }

    const fileBuffer = getBuffer(file);

    if (!fileBuffer) {
        return res.status(400).json({
            success: false,
            message: "Failed to process the file"
        })
    }

    const cloud = await cloudinary.uploader.upload(fileBuffer, {
        folder: "blog-app/profile-pictures",
    })

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            image: cloud.secure_url
        },
        { new: true }
    )

    // regenerate token with updated user

    const token = jwt.sign({ user }, jwtSecret, signOptions)

    res.status(200).json({
        success: true,
        message: "Profile picture updated successfully",
        token,
        user
    })
});