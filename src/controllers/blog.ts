import { PrismaClient } from "@prisma/client";

import { type Request, type Response } from "express";

const client = new PrismaClient();

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// Create a Blog
export const createBlog = async (req: Request, res: Response) => {
  try {
    const { title, synopsis, featuredImageUrl, content } = req.body;

    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized. please login." });
    }

    await client.blog.create({
      data: {
        title,
        synopsis,
        featuredImageUrl,
        content,
        userId: req.user.id,
      },
    });

    res.status(201).json({ message: "Blog created successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Something went wrong" });
  }
};


// Get All Blogs

export const getAllBlogs = async (req: Request, res: Response) => {
  try {
    const blogs = await client.blog.findMany({
      where: { isDeleted: false },
      select: {
        id: true,
        title: true,
        synopsis: true,
        featuredImageUrl: true,
        content: true
      },
      
      orderBy: { createdAt: "desc" },
    });
res.status(200).json(blogs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Something went wrong" });
  
  }
};

// Get Single Blog by ID
export const getBlogById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const blog = await client.blog.findUnique({
      where: { id:String(id) },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            username: true,
          },
        },
      },
    });

    if (!blog || blog.isDeleted) {
      return res.status(404).json({ message: "Blog not found" });
    }

    res.status(200).json(blog);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Something went wrong" });
  }
};


//update blog
export const updateBlog = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { title, synopsis, featuredImageUrl, content } = req.body;
        const userId = req.user.id;

        await client.blog.updateMany({
            where: {
                id: String(id),
                userId,
            },
            data: {
                title: title && title,
                synopsis: synopsis && synopsis,
                featuredImageUrl: featuredImageUrl && featuredImageUrl,
                content: content && content,
            },
        });
        return res.status(200).json({ message: "Blog updated successfully"});
    } catch (error) {
        return res.status(500).json({ message: "Something went wrong! Kindly try again."})
    }
};

//move blog to trash
export const moveBlogToTrash = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        console.log(id)
        const userId = req.user.id
        console.log(userId)
        if (!id) {
            return res.status(400).json({
                message: "Blog id is required."
            });
        }
       
        const existingBlog = await client.blog.findFirst({
            where: {
               
              id: String(id),
              isDeleted: false,
              userId: String(userId)
                
            }
        });
        res.status(200).json({
            message: "Blog successfully moved to trash."
        });
    } catch (err) {
        console.error("Error trashing blog:", err);
        res.status(500).json({
            message: "Something went wrong. Please try again later."
        });
    }
}

        // Restore Blog from Trash
export const restoreBlogFromTrash = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const blog = await client.blog.findUnique({
      where: { id: String(id) },
    });

    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    if (blog.userId !== userId) {
      return res.status(403).json({ message: "You are not authorized to restore this blog." });
    }

    if (!blog.isDeleted) {
      return res.status(400).json({ message: "Blog is not in trash." });
    }

    await client.blog.update({
      where: { id: String(id) },
      data: { isDeleted: false },
    });

    return res.status(200).json({ message: "Blog restored successfully." });
  } catch (error) {
    console.error("Error restoring blog:", error);
    return res.status(500).json({ message: "Something went wrong! Kindly try again." });
  }
};


// Permanently Delete Blog
export const deleteBlogPermanent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const blog = await client.blog.findUnique({
      where: { id: String(id) },
    });

    if (!blog) {
      return res.status(404).json({ message: "Blog not found." });
    }

    
    if (blog.userId !== userId) {
      return res.status(403).json({ message: "You are not authorized to delete this blog." });
    }

    
    await client.blog.delete({
      where: { id: String(id) },
    });

    return res.status(200).json({ message: "Blog permanently deleted." });
  } catch (error) {
    console.error("Error deleting blog permanently:", error);
    return res.status(500).json({ message: "Something went wrong! Kindly try again." });
  }
};
