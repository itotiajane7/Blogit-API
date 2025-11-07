import { type Request, type Response } from 'express'
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const client = new PrismaClient();



// Register user
export const register = async function (req: Request, res: Response) {
    try {
        const { firstName, lastName, emailAddress, username, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 11);

        await client.user.create({
            data: {
                firstName,
                lastName,
                emailAddress,
                username,
                password: hashedPassword
            }
        });

        res.status(201).json({ message: "User registered successfully" });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: "Something went wrong" });
    }
};


// Login user
export const login = async function (req: Request, res: Response) {
  try {
    const { identifier, password } = req.body;

    const user = await client.user.findFirst({
      where: {
        OR: [{ emailAddress: identifier }, { username: identifier }],
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Wrong login credentials" });
    }

    const passwordsMatch = await bcrypt.compare(password, user.password);
    if (!passwordsMatch) {
      return res.status(400).json({ message: "Wrong login credentials" });
    }

    const payload = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
      emailAddress: user.emailAddress,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET_KEY!, { expiresIn: "14d" });

    
    res.cookie("authToken", token, {
      httpOnly: true,                              
      secure: process.env.NODE_ENV === "production", 
      sameSite: "strict",                          
      maxAge: 14 * 24 * 60 * 60 * 1000,            
    });

    res.status(200).json({ message: "Login successful", user: payload });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Something went wrong" });
  }
};


// Logout user
export const logout = async function (req: Request, res: Response) {
    try {
        // In a real app, you would clear a token or session.
        res.status(200).json({ message: "Logout successful" });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: "Something went wrong" });
    }
};