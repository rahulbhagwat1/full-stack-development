import express from "express";
import { login,logout,signup,profile ,Delete } from "../controllers/userControl.js";
import authUserMiddleware from "../middleware/authUserMiddleware.js";


const userRouter = express.Router();


userRouter.post("/login" , login);
userRouter.post("/logout" , authUserMiddleware ,logout);
userRouter.post("/signup" , signup);
userRouter.get("/profile" , authUserMiddleware ,profile);
userRouter.delete("/delete" , authUserMiddleware ,Delete);


export default userRouter;