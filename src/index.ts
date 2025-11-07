import express, { type Request, type Response } from "express";
import dotenv from "dotenv";
import cookieparser from 'cookie-parser';
import { checkDetails } from "./middlewares/checkDetails.ts";
import { checkUsernameAndEmail } from "./middlewares/checkUsernameAndEmail.ts";
import { checkPasswordStrength } from "./middlewares/checkpasswordStrength.ts";
import { register, login, logout } from "./controllers/auth.ts";
import { verifyToken } from   "./middlewares/verifyToken.ts";
import { createBlog, getAllBlogs, getBlogById, updateBlog, moveBlogToTrash,  restoreBlogFromTrash, deleteBlogPermanent} from "./controllers/blog.ts";
import { getUserProfile, updateProfile, getBlogsByUser, getUserTrash, updatePassword} from "./controllers/user.ts";
const app = express();

dotenv.config();
app.use(express.json());
app.use(cookieparser())



app.get("/", (_req, res) => {
  res.status(200).send("<h1>Welcome to BlogIt API </h1>");
});


app.post("/auth/register",checkDetails, checkUsernameAndEmail, checkPasswordStrength, register);
app.post("/auth/login", login);
app.post("/auth/logout", logout);

// tasks endpoints
app.post("/blogs",verifyToken, createBlog)
app.get("/blogs", getAllBlogs);
app.get("/blogs/:id", getBlogById);
app.patch("/blogs/:id",verifyToken, updateBlog)
app.patch("/blogs/trash/:id" , verifyToken, moveBlogToTrash)
app.patch("/blogs/restore/:id", verifyToken, restoreBlogFromTrash)
app.delete("/blogs/:id", verifyToken, deleteBlogPermanent);

//users endpoints
app.get("/users", verifyToken, getUserProfile)
app.patch("/users", verifyToken,checkUsernameAndEmail, updateProfile)
app.get("/users/blogs", verifyToken, getBlogsByUser);
app.get("/users/trash", verifyToken, getUserTrash)
app.patch("/users/password", verifyToken, updatePassword)

// Start server
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`Server is running at: http://localhost:${PORT}/`);
});
