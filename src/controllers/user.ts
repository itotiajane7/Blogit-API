import {type Request, type Response} from 'express'
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const client = new PrismaClient();
//Get the user profile
export const getUserProfile = async (req:Request, res: Response) => {
    try {
        const userId = req.user.id;
        const profile = await client.user.findUnique({
        where:{
            id: userId
        },
        select: {
            firstName: true,
            lastName: true,
            emailAddress: true,
            username: true,
            dateJoined: true,
            lastupdate: true,
}})
        res.status(200).json(profile)
    } catch(e) {
        res.status(500).json({ message: "something went wrong"})
    }}

    //update a user profile
    export const updateProfile = async(req: Request, res: Response) => {
        try {
            const { firstName, lastName, username, emailAddress} = req.body;
            const userId = req.user.id;
           await client.user.update({
                where: {
                    id: userId
                },
                data:{
                   firstName: firstName && firstName,
                   lastName:  lastName && lastName,
                   username: username && username, 
                   emailAddress: emailAddress && emailAddress
       }
            })

            res.status(200).json({message:"Profile updated successfully"});
        } catch(e) {
          res.status(500).json({ message: "something went wrong"})
        }    }

      // Get blog by user  
        export const getBlogsByUser = async (req: Request, res: Response) => {
  try {
    
     const userId = req.user.id;
     const blogs = await client.blog.findMany({
      where: {
         userId,  
        isDeleted: false
      },
      select: {
        title: true,
        synopsis: true,
        featuredImageUrl: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (blogs.length === 0) {
      return res.status(404).json({ message: 'No blogs found for this user' });
    }
    res.status(200).json(blogs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Get user's trash
export const getUserTrash = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const trashedBlogs = await client.blog.findMany({
      where: {
        userId,
        isDeleted: true,
      },
      select: {
        title: true,
        synopsis: true,
        featuredImageUrl: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    
    if (trashedBlogs.length === 0) {
      return res.status(404).json({ message: "No blogs found in trash." });
    }

   return res.status(200).json(trashedBlogs);
  } catch (error) {
    console.error("Error fetching user's trash:", error);
    return res.status(500).json({ message: "Something went wrong! Kindly try again." });
  }
};

// Update user's password
export const updatePassword = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Please provide both current and new passwords." });
    }

    const user = await client.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Current password is incorrect." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 11);

    await client.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return res.status(200).json({ message: "Password updated successfully." });

  } catch (error) {
    console.error("Error updating password:", error);
    return res
      .status(500)
      .json({ message: "Something went wrong! Kindly try again." });
  }
};
