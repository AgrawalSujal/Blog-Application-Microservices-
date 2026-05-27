import { AuthenticatedRequest } from "../middleware/isAuth.js";
import getBuffer from "../utils/dataUri.js";
import sql from "../utils/db.js";
import { invalidateCacheJob } from "../utils/rabbitmq.js";
import TryCatch from "../utils/TryCatch.js";
import { v2 as cloudinary } from "cloudinary";

export const createBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
    const { title, description, blogcontent, category } = req.body;
    const file = req.file;
    const authorValue = req.user?.name ?? req.user?._id;

    if (!file) {
        return res.status(400).json({ message: "Please Upload an Image" });
    }

    const fileBuffer = await getBuffer(file);

    if (!fileBuffer) {
        return res.status(400).json({ message: "Failed to generate buffer for file" });
    }

    const cloud = await cloudinary.uploader.upload(fileBuffer, {
        folder: "blog-app/blog-images"
    })

    const result = await sql`INSERT INTO blogs (title, description, blogcontent, category, image, author) VALUES (${title}, ${description}, ${blogcontent}, ${category}, ${cloud.secure_url}, ${authorValue}) RETURNING *`;

    await invalidateCacheJob(["blogs:*"]);

    res.status(201).json({
        success: true,
        message: "Blog created successfully",
        blog: result[0]
    })
})


export const updateBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const { title, description, blogcontent, category } = req.body;
    const file = req.file;
    const authorValue = req.user?.name ?? req.user?._id;

    const blog = await sql`SELECT * FROM blogs WHERE id = ${id} AND author = ${authorValue}`;

    if (blog.length === 0) {
        return res.status(404).json({
            success: false,
            message: "Blog not found"
        })
    }

    if (blog[0].author !== authorValue) {
        return res.status(403).json({
            success: false,
            message: "You are not authorized to update this blog"
        })
    }

    let image = blog[0].image;

    if (file) {
        const fileBuffer = await getBuffer(file);

        if (!fileBuffer) {
            return res.status(400).json({ message: "Failed to generate buffer for file" });
        }

        const cloud = await cloudinary.uploader.upload(fileBuffer, {
            folder: "blog-app/blog-images"
        })

        image = cloud.secure_url;
    }

    const updateBlog = await sql`
        UPDATE blogs SET 
            title = ${title},
         description = ${description || blog[0].description},
          blogcontent = ${blogcontent || blog[0].blogcontent}, 
          category = ${category || blog[0].category}, 
          image = ${image}
         WHERE id = ${id} RETURNING *`;

    await invalidateCacheJob(["blogs:*", `blog:${id}`]);

    res.status(200).json({
        success: true,
        message: "Blog updated successfully",
        blog: updateBlog[0]
    })

});

export const deleteBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const authorValue = req.user?.name ?? req.user?._id;

    const blog = await sql`SELECT * FROM blogs WHERE id = ${id}`;

    if (blog.length === 0) {
        return res.status(404).json({
            success: false,
            message: "Blog not found"
        })
    }

    if (blog[0].author !== authorValue) {
        return res.status(403).json({
            success: false,
            message: "You are not authorized to delete this blog"
        })
    }

    await sql`DELETE FROM savedblogs WHERE blogid = ${id}`;
    await sql`DELETE FROM comments WHERE blogid = ${id}`;
    await sql`DELETE FROM blogs WHERE id = ${id}`;

    await invalidateCacheJob(["blogs:*", `blog:${id}`]);

    res.status(200).json({
        success: true,
        message: "Blog deleted successfully"
    })
});
