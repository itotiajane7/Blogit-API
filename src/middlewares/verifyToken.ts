import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

export function verifyToken(req: Request, res: Response, next: NextFunction) {
  try {
    // Get token from cookies (your authToken cookie)
    const { authToken } = req.cookies;

    if (!authToken) {
      return res.status(401).json({ message: "Unauthorized. please login." });
    }

    // Verify and decode the token
    const decoded = jwt.verify(authToken, process.env.JWT_SECRET_KEY as string);

    // Attach the decoded user to the request
    req.user = decoded;

    // Continue to the next middleware or controller
    next();
  } catch (error) {
    console.error("verifyToken error:", error);
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}