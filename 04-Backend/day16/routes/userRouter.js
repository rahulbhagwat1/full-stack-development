import express from "express";
import { login,logout,signup,profile ,Delete } from "../controllers/userControl.js";
import authUserMiddleware from "../middleware/authUserMiddleware.js";
import unauthenticatedRateLimiter from "../middleware/unauthenticatedRatelimiter.js";
import rateLimiter from "../middleware/rateLimiter.js";
import loadUserMiddleware from "../middleware/loadUser.js"


const userRouter = express.Router();


userRouter.post("/login" , unauthenticatedRateLimiter, login);
userRouter.post("/logout" , authUserMiddleware , rateLimiter,logout);
userRouter.post("/signup" , unauthenticatedRateLimiter , signup);
userRouter.get("/profile" , authUserMiddleware ,rateLimiter,loadUserMiddleware ,profile);
userRouter.delete("/delete" , authUserMiddleware , loadUserMiddleware,Delete);


export default userRouter;